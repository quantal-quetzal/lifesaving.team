"use client";

import { NiceConfirmationModal } from "@/client/components/general/modals/ConfirmationModal";
import { StyledForm } from "@/client/components/general/StyledForm";
import { H4 } from "@/client/components/typography/Typography";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/client/components/ui/AlertDialog";
import { IconButton } from "@/client/components/ui/Button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/client/components/ui/Form";
import { Input, numberFieldProps } from "@/client/components/ui/Input";
import { MultiSelect } from "@/client/components/ui/multi-select";
import { RadioGroup, RadioGroupItem } from "@/client/components/ui/RadioGroup";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/Select";
import { Separator } from "@/client/components/ui/Separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/Table";
import { toast } from "@/client/components/ui/useToast";
import { requiredVolunteersCount } from "@/client/utils/wettkampf";
import {
  volunteerAnzahlSchema,
  Wettkampf,
} from "@/server/competitions/competitionSchema";
import {
  Registrierung,
  registrierungSchema,
} from "@/server/competitions/registrationSchema";
import { trpc } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";

const defaultRegistrierung = ({
  uid,
  defaultWertungsklasseId,
  wettkampf,
}: {
  uid: string;
  defaultWertungsklasseId: string;
  wettkampf: Wettkampf;
}) =>
  ({
    wettkampfUid: uid,
    gliederung: "",
    email: "",
    ansprechpartner: {
      name: "",
      telefon: "",
    },
    teilnehmer: {
      starter: [
        {
          person: {
            vorname: "",
            nachname: "",
            geburtsjahrgang: 2010,
            geschlecht: "weiblich",
          },
          wertungsklasseId: defaultWertungsklasseId,
          disziplinen: [],
        },
      ],
      staffeln: null,
    },
    abfragenAntworten: {
      abfrageAntworten:
        wettkampf.abfragen?.abfragen.map((a) => ({
          id: a.id,
          abfrage: a.abfrage,
          antwort: a.type === "boolean" ? false : a.type === "number" ? 0 : "",
        })) ?? [],
    },
  }) satisfies Registrierung;

const formSchema = registrierungSchema;

const bestMatchWertungsklasseId = ({
  wettkampf,
  jahrgang,
}: {
  wettkampf: Wettkampf;
  jahrgang: number;
}) => {
  const jhg = jahrgang;

  const bestMatchWertungsklasseId =
    wettkampf.wertungsklassen?.wertungsklassen
      ?.filter((klasse) => {
        // Ensure the birth year falls within the defined range of the class
        const minYear =
          klasse.juengsterGeburtsjahrgang ?? Number.MIN_SAFE_INTEGER;
        const maxYear =
          klasse.aeltesterGeburtsjahrgang ?? Number.MAX_SAFE_INTEGER;

        return jhg <= minYear && jhg >= maxYear;
      })
      ?.sort((klasseA, klasseB) => {
        // Prioritize classes with tighter restrictions, meaning smaller year ranges
        const rangeA =
          (klasseA.aeltesterGeburtsjahrgang ?? Number.MAX_SAFE_INTEGER) -
          (klasseA.juengsterGeburtsjahrgang ?? Number.MIN_SAFE_INTEGER);
        const rangeB =
          (klasseB.aeltesterGeburtsjahrgang ?? Number.MAX_SAFE_INTEGER) -
          (klasseB.juengsterGeburtsjahrgang ?? Number.MIN_SAFE_INTEGER);

        // The class with the tighter range (smaller difference) should come first
        return rangeA - rangeB;
      })
      ?.map((klasse) => klasse.id) // Map to IDs
      ?.shift() ?? // Get the first (best match)
    wettkampf.wertungsklassen?.wertungsklassen?.[0]?.id ?? // Fallback to the first class
    ""; // Final fallback if no class is found

  return bestMatchWertungsklasseId;
};

const initialDisziplinenForWertungsklasse = ({
  wettkampf,
  wertungsklasseId,
}: {
  wettkampf: Wettkampf;
  wertungsklasseId: string;
}): string[] => {
  // 1. Get the wertungsklasse from wettkampf by ID
  const wertungsklasse = wettkampf.wertungsklassen?.wertungsklassen?.find(
    (klasse) => klasse.id === wertungsklasseId,
  );

  if (!wertungsklasse) {
    // If no matching wertungsklasse is found, return an empty array
    return [];
  }

  // 2. Check the disziplinen array inside the wertungsklasse
  const { disziplinen, anzahlGewerteteStartsImMehrkampf, anzahlStarts } =
    wertungsklasse;

  if (!disziplinen || disziplinen.length === 0) {
    // If there are no disziplinen, return an empty array
    return [];
  }

  // 3. Condition 1: If number of disziplinen and anzahlGewerteteStartsImMehrkampf is equal, return all disziplin ids
  if (disziplinen.length === anzahlGewerteteStartsImMehrkampf) {
    return disziplinen.map((disziplin) => disziplin.disziplinId);
  }

  // 4. Condition 2: If anzahlStarts.min and anzahlGewerteteStartsImMehrkampf is equal, return all disziplin ids
  if (anzahlStarts?.min === anzahlGewerteteStartsImMehrkampf) {
    return disziplinen.map((disziplin) => disziplin.disziplinId);
  }

  // 5. Otherwise, return an empty array because the user has to choose
  return [];
};

const disziplinenForWertungklasse = ({
  wettkampf,
  wertungsklasseId,
}: {
  wettkampf: Wettkampf;
  wertungsklasseId: string;
}) => {
  const wertungsklasse = wettkampf.wertungsklassen?.wertungsklassen?.find(
    (klasse) => klasse.id === wertungsklasseId,
  );

  if (!wertungsklasse) {
    // If no matching wertungsklasse is found, return an empty array
    return [];
  }

  return wertungsklasse.disziplinen
    .map((d) => wettkampf.disziplinen?.find((wkd) => wkd.id === d.disziplinId))
    .flatMap((d) => (d ? [d] : []));
};

export const RegistrierungsForm = ({
  wettkampf,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  wettkampf: Wettkampf;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: (regId: string) => void;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultRegistrierung({
      wettkampf,
      uid: wettkampf.uid,
      defaultWertungsklasseId:
        wettkampf.wertungsklassen?.wertungsklassen?.[0]?.id ?? "",
    }),
  });

  const { mutateAsync: register } = trpc.meet.register.useMutation();

  if (wettkampf.typ !== "Einzel")
    throw new Error("Aktuell werden nur Einzelwettkämpfe unterstützt.");

  const {
    fields: starterFields,
    append: appendStarter,
    remove: removeStarter,
  } = useFieldArray({
    control: form.control,
    name: "teilnehmer.starter",
  });

  const abfrageAntworten =
    form.watch("abfragenAntworten.abfrageAntworten") ?? [];
  const abfrageTyp = (id: string) =>
    wettkampf.abfragen?.abfragen.find((a) => a.id === id)?.type ?? "text";

  const anzahlTeilnehmer = form.watch("teilnehmer.starter")?.length ?? 0;
  const [requiredVolunteers, setRequiredVolunteers] = useState<
    {
      qualification: z.infer<typeof volunteerAnzahlSchema>["qualifikation"];
      requiredVolunteersCount: number;
    }[]
  >([]);
  useEffect(() => {
    const req = requiredVolunteersCount({
      anzahlTeilnehmer,
      volunteers: wettkampf.volunteers,
    });
    setRequiredVolunteers(req);
  }, [wettkampf, anzahlTeilnehmer]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      const modalResult = await NiceModal.show(NiceConfirmationModal, {
        title: "Bestätigung",
        description: "Möchtest du die Anmeldung jetzt versenden?",
      });

      if (modalResult) {
        try {
          const registration = await register({ registrierung: values });
          if (afterSuccessfulSubmit)
            afterSuccessfulSubmit(registration.registration.id);
        } catch (err) {
          toast({
            title:
              "Es ist ein Fehler aufgetreten. Der Plattformverwalter wurde informiert.",
            description:
              "Du kannst versuchen, die Anmeldung erneut abzusenden.",
            variant: "destructive",
          });
        }
      } else {
        if (afterSubmit) afterSubmit();
      }
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm id="RegistrierungForm" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-8">
          <div className="space-y-4">
            <H4>Allgemein</H4>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormDescription>
                    E-Mail-Adresse der meldenden Person
                  </FormDescription>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="gliederung"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gliederung</FormLabel>
                  <FormDescription>
                    Für welche Gliederung meldest du? (ohne "DLRG" oder "OG")
                  </FormDescription>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="ansprechpartner.name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name des Ansprechpartners</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="ansprechpartner.telefon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobilnummer des Ansprechpartners</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Separator />
          <div className="space-y-4">
            <H4>Gebühren</H4>
            <FormField
              control={form.control}
              name="gebuehren.kontoinhaber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kontoinhaber</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="gebuehren.iban"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>IBAN</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Separator />
          <div className="space-y-4">
            <div>
              <H4>Teilnehmer</H4>
              <p className="block sm:hidden text-muted-foreground text-sm pt-2">
                Tabelle horizontal scrollbar
              </p>
            </div>
            <Table className="min-w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="tn !p-1">Nr.</TableHead>
                  <TableHead className="tn !p-1">Vorname</TableHead>
                  <TableHead className="tn !p-1">Nachname</TableHead>
                  <TableHead className="tn !p-1">Geburtsjahr</TableHead>
                  <TableHead className="tn !p-1">Geschlecht</TableHead>
                  <TableHead className="tn !p-1">Altersklasse</TableHead>
                  <TableHead className="tn !p-1"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {starterFields.length > 0 ? (
                  starterFields.map((field, index) => {
                    const { vorname, nachname } = field.person;
                    const completeName = [vorname, nachname].join(" ");

                    return (
                      <>
                        <TableRow
                          key={field.id}
                          className="border-b-0 hover:bg-transparent"
                        >
                          <TableCell className="tn !p-1 !pt-4 text-center">
                            {index + 1}
                          </TableCell>
                          <TableCell className="tn !p-1 !pt-4">
                            <FormField
                              control={form.control}
                              name={`teilnehmer.starter.${index}.person.vorname`}
                              render={({ field }) => {
                                return (
                                  <FormItem>
                                    <Input className="min-w-28" {...field} />
                                    <FormMessage />
                                  </FormItem>
                                );
                              }}
                            />
                          </TableCell>
                          <TableCell className="tn !p-1 !pt-4">
                            <FormField
                              control={form.control}
                              name={`teilnehmer.starter.${index}.person.nachname`}
                              render={({ field }) => {
                                return (
                                  <FormItem>
                                    <Input className="min-w-28" {...field} />
                                    <FormMessage />
                                  </FormItem>
                                );
                              }}
                            />
                          </TableCell>
                          <TableCell className="tn !p-1 !pt-4">
                            <FormField
                              control={form.control}
                              name={`teilnehmer.starter.${index}.person.geburtsjahrgang`}
                              render={({ field }) => {
                                return (
                                  <>
                                    <FormItem>
                                      <Input
                                        className="min-w-24"
                                        {...numberFieldProps({
                                          field,
                                          displayZeroAsEmptyString: false,
                                          additionalOnChange: (e) => {
                                            const wertungsklasseId =
                                              bestMatchWertungsklasseId({
                                                wettkampf,
                                                jahrgang: e.currentTarget.value,
                                              });
                                            form.setValue(
                                              `teilnehmer.starter.${index}.wertungsklasseId`,
                                              wertungsklasseId,
                                            );
                                            const disziplinenIds =
                                              initialDisziplinenForWertungsklasse(
                                                { wettkampf, wertungsklasseId },
                                              );

                                            form.setValue(
                                              `teilnehmer.starter.${index}.disziplinen`,
                                              disziplinenIds.map((d) => ({
                                                disziplinId: d,
                                              })),
                                            );
                                          },
                                        })}
                                        min={1900}
                                        max={2100}
                                      />
                                      <FormMessage />
                                    </FormItem>
                                  </>
                                );
                              }}
                            />
                          </TableCell>
                          <TableCell className="tn !p-1 !pt-4">
                            <FormField
                              control={form.control}
                              name={`teilnehmer.starter.${index}.person.geschlecht`}
                              render={({ field }) => {
                                return (
                                  <Select
                                    onValueChange={(v) => field.onChange(v)}
                                    value={field.value}
                                  >
                                    <SelectTrigger className="w-full">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectGroup>
                                        <SelectLabel>Geschlecht</SelectLabel>
                                        <SelectItem value={"männlich"}>
                                          m
                                        </SelectItem>
                                        <SelectItem value={"weiblich"}>
                                          w
                                        </SelectItem>
                                      </SelectGroup>
                                    </SelectContent>
                                  </Select>
                                );
                              }}
                            />
                          </TableCell>
                          <TableCell className="tn !p-1 !pt-4">
                            <FormField
                              control={form.control}
                              name={`teilnehmer.starter.${index}.wertungsklasseId`}
                              render={({ field }) => {
                                return (
                                  <Select
                                    onValueChange={(v) => {
                                      field.onChange(v);
                                      const disziplinenIds =
                                        initialDisziplinenForWertungsklasse({
                                          wettkampf,
                                          wertungsklasseId: v,
                                        });

                                      form.setValue(
                                        `teilnehmer.starter.${index}.disziplinen`,
                                        disziplinenIds.map((d) => ({
                                          disziplinId: d,
                                        })),
                                      );
                                    }}
                                    value={field.value}
                                  >
                                    <SelectTrigger className="w-36">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectGroup>
                                        <SelectLabel>Altersklasse</SelectLabel>
                                        {wettkampf.wertungsklassen?.wertungsklassen?.map(
                                          (klasse) => {
                                            return (
                                              <SelectItem
                                                key={`wertungsklasse-${klasse.id}`}
                                                value={klasse.id}
                                              >
                                                {klasse.name}
                                              </SelectItem>
                                            );
                                          },
                                        )}
                                      </SelectGroup>
                                    </SelectContent>
                                  </Select>
                                );
                              }}
                            />
                          </TableCell>
                          <TableCell className="tn !p-1 !pt-4">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <IconButton
                                  title="löschen"
                                  icon={Trash}
                                  type="button"
                                  variant={"destructive"}
                                  size={"xs"}
                                ></IconButton>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Löschen</AlertDialogTitle>
                                </AlertDialogHeader>
                                <AlertDialogDescription>
                                  {completeName
                                    ? `${completeName} wirklich aus der Liste entfernen?`
                                    : "Diesen Eintrag wirklich löschen?"}
                                </AlertDialogDescription>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>
                                    Nein, doch nicht
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => {
                                      removeStarter(index);
                                    }}
                                  >
                                    Ja, entfernen
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                        <TableRow className="hover:bg-transparent">
                          <TableCell className="tn !p-1 !pb-4 text-center"></TableCell>
                          <TableCell colSpan={42} className="tn !p-1 !pb-4">
                            <MultiSelect
                              maxSelectable={4}
                              maxCount={10}
                              selectedValues={form
                                .watch(
                                  `teilnehmer.starter.${index}.disziplinen`,
                                )
                                .map((d) => d.disziplinId)}
                              options={disziplinenForWertungklasse({
                                wettkampf,
                                wertungsklasseId: form.watch(
                                  `teilnehmer.starter.${index}.wertungsklasseId`,
                                ),
                              }).map((d) => ({
                                label: d.name,
                                value: d.id,
                              }))}
                              setSelectedValues={(values) =>
                                form.setValue(
                                  `teilnehmer.starter.${index}.disziplinen`,
                                  disziplinenForWertungklasse({
                                    wettkampf,
                                    wertungsklasseId: form.watch(
                                      `teilnehmer.starter.${index}.wertungsklasseId`,
                                    ),
                                  })
                                    .filter((d) => values.includes(d.id))
                                    .map((d) => ({
                                      disziplinId: d.id,
                                      disziplinName: d.name,
                                    })),
                                )
                              }
                              onValueChange={() => {}}
                              placeholder="Disziplinenauswahl"
                            />
                          </TableCell>
                        </TableRow>
                      </>
                    );
                  })
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={42}
                      className="text-center text-muted-foreground md:p-2 !pb-4"
                    >
                      Noch keine Teilnehmer
                    </TableCell>
                  </TableRow>
                )}
                <TableRow className="hover:bg-transparent">
                  <TableCell className="tn !p-1 !pt-2 text-center"></TableCell>
                  <TableCell className="tn !p-1 !pt-2" colSpan={42}>
                    <IconButton
                      type="button"
                      variant={"outline"}
                      title="Teilnehmer hinzufügen"
                      icon={Plus}
                      onClick={() => {
                        appendStarter({
                          person: {
                            vorname: "",
                            nachname: "",
                            geburtsjahrgang: 2010,
                            geschlecht: "weiblich",
                          },
                          wertungsklasseId: "",
                          disziplinen: [],
                        });
                        setTimeout(
                          () =>
                            window.scrollBy({
                              top: 200,
                              behavior: "smooth",
                            }),
                          0,
                        );
                      }}
                    >
                      Teilnehmer hinzufügen
                    </IconButton>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <Separator />
          <div className="space-y-4">
            <div>
              <H4>Helfer/Kampfrichter</H4>
              <p className="block sm:hidden text-muted-foreground text-sm pt-2">
                Tabelle horizontal scrollbar
              </p>
            </div>
            <Table className="min-w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="tn !p-1">Nr.</TableHead>
                  <TableHead className="tn !p-1">Anforderung</TableHead>
                  <TableHead className="tn !p-1">Vorname</TableHead>
                  <TableHead className="tn !p-1">Nachname</TableHead>
                  <TableHead className="tn !p-1">Qualifikation</TableHead>
                  <TableHead className="tn !p-1"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requiredVolunteers.map((v, i) => {
                  const count = v.requiredVolunteersCount;

                  return Array.from({ length: count }).map((_, rowIndex) => {
                    const flatIndex =
                      requiredVolunteers
                        .slice(0, i)
                        .reduce(
                          (total, curr) => total + curr.requiredVolunteersCount,
                          0,
                        ) + rowIndex;
                    return (
                      <TableRow key={`volunteer-${flatIndex}`}>
                        <TableCell className="tn !p-1 text-center">
                          {flatIndex + 1}
                        </TableCell>
                        <TableCell className="tn !p-1">
                          {mapVolunteerQualification[v.qualification]}
                        </TableCell>
                        <TableCell className="tn !p-1">
                          <FormField
                            control={form.control}
                            name={`volunteers.volunteers.${flatIndex}.vorname`}
                            render={({ field }) => (
                              <FormItem>
                                <Input className="min-w-28" {...field} />
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </TableCell>
                        <TableCell className="tn !p-1">
                          <FormField
                            control={form.control}
                            name={`volunteers.volunteers.${flatIndex}.nachname`}
                            render={({ field }) => (
                              <FormItem>
                                <Input className="min-w-28" {...field} />
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </TableCell>
                        <TableCell className="tn !p-1">
                          <FormField
                            control={form.control}
                            name={`volunteers.volunteers.${flatIndex}.qualifikation`}
                            render={({ field }) => {
                              return (
                                <FormItem>
                                  <Select
                                    onValueChange={(v) => field.onChange(v)}
                                    value={field.value}
                                  >
                                    <SelectTrigger className="w-40">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectGroup>
                                        {[
                                          { label: "Helfer", value: "helfer" },
                                          {
                                            label: "Kampfrichter F1",
                                            value: "kampfrichter_f1",
                                          },
                                          {
                                            label: "Kampfrichter E1",
                                            value: "kampfrichter_e1",
                                          },
                                          {
                                            label: "Kampfrichter D1",
                                            value: "kampfrichter_d1",
                                          },
                                          {
                                            label: "Kampfrichter E3",
                                            value: "kampfrichter_e3",
                                          },
                                          {
                                            label: "Kampfrichter D3",
                                            value: "kampfrichter_d3",
                                          },
                                        ].map((v) => (
                                          <SelectItem
                                            key={v.value}
                                            value={v.value}
                                          >
                                            {v.label}
                                          </SelectItem>
                                        ))}
                                      </SelectGroup>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              );
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  });
                })}
              </TableBody>
            </Table>
          </div>
          <Separator />
          {!!abfrageAntworten.length && (
            <div className="space-y-4">
              <H4>Abfragen</H4>
              <Table className="min-w-full">
                <TableBody>
                  {abfrageAntworten.map((v, i) => {
                    const typ = abfrageTyp(v.id);

                    return (
                      <FormField
                        key={`abfragenAntworten.abfrageAntworten.${i}.antwort`}
                        control={form.control}
                        name={`abfragenAntworten.abfrageAntworten.${i}.antwort`}
                        render={({ field }) => {
                          return (
                            <>
                              <TableRow
                                key={`abfragen-${v.id}`}
                                data-type={typ}
                                className="h-12 data-[type=text]:border-b-0 hover:bg-transparent"
                              >
                                <TableCell className="tn !p-1">
                                  {v.abfrage}
                                </TableCell>
                                <TableCell className="tn !p-1">
                                  {typ === "number" ? (
                                    <div className="flex justify-end">
                                      <FormItem>
                                        <Input
                                          className="w-20"
                                          {...numberFieldProps({
                                            field,
                                            displayZeroAsEmptyString: false,
                                          })}
                                        />
                                        <FormMessage />
                                      </FormItem>
                                    </div>
                                  ) : typ === "boolean" ? (
                                    <div className="flex justify-end">
                                      <FormItem className="">
                                        <FormControl>
                                          <RadioGroup
                                            onValueChange={(v) =>
                                              field.onChange(
                                                v === "true" ? true : false,
                                              )
                                            }
                                            value={
                                              (field.value as boolean)
                                                ? "true"
                                                : "false"
                                            }
                                            className="flex flex-row gap-2"
                                          >
                                            <FormItem className="border border-input rounded">
                                              <FormLabel className="font-normal flex p-2 items-center gap-2 space-y-0">
                                                <FormControl>
                                                  <RadioGroupItem
                                                    value={"true"}
                                                  />
                                                </FormControl>
                                                Ja
                                              </FormLabel>
                                            </FormItem>
                                            <FormItem className="border border-input rounded">
                                              <FormLabel className="font-normal flex p-2 items-center gap-2 space-y-0">
                                                <FormControl>
                                                  <RadioGroupItem
                                                    value={"false"}
                                                  />
                                                </FormControl>
                                                Nein
                                              </FormLabel>
                                            </FormItem>
                                          </RadioGroup>
                                        </FormControl>
                                        {/* <Label className="flex gap-2 items-center p-2 justify-end">
                                          {!!field.value ? "Ja" : "Nein"}
                                          <Checkbox
                                            checked={!!field.value}
                                            onCheckedChange={(c) =>
                                              field.onChange(!!c)
                                            }
                                          />
                                          <FormMessage />
                                        </Label> */}
                                      </FormItem>
                                    </div>
                                  ) : null}
                                </TableCell>
                              </TableRow>
                              {typ === "text" && (
                                <TableRow
                                  className="h-12 hover:bg-transparent"
                                  key={`abfragen-${v.id}-2`}
                                >
                                  <TableCell
                                    colSpan={42}
                                    className="tn !p-1 text-center"
                                  >
                                    <FormItem>
                                      <Input
                                        className="w-full"
                                        value={(field.value ?? "") + ""}
                                        onChange={(e) =>
                                          field.onChange(e.currentTarget.value)
                                        }
                                      />
                                      <FormMessage />
                                    </FormItem>
                                  </TableCell>
                                </TableRow>
                              )}
                            </>
                          );
                        }}
                      />
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </StyledForm>
    </Form>
  );
};

const mapVolunteerQualification: Record<
  z.infer<typeof volunteerAnzahlSchema>["qualifikation"],
  string
> = {
  helfer: "Helfer",
  kampfrichter_beliebig: "Kampfrichter beliebig",
  kampfrichter_f1: "Kampfrichter F1",
  kampfrichter_e1: "Kampfrichter E1",
  kampfrichter_d1: "Kampfrichter D1",
  kampfrichter_e3: "Kampfrichter E3",
  kampfrichter_d3: "Kampfrichter D3",
};
