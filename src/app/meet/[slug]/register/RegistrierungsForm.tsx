"use client";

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
import { Wettkampf } from "@/server/competitions/competitionSchema";
import {
  Registrierung,
  registrierungSchema,
} from "@/server/competitions/registrationSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";

const defaultRegistrierung = ({ uid }: { uid: string }) =>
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
            vorname: "Felix",
            nachname: "Gehring",
            geburtsjahrgang: 1986,
            geschlecht: "männlich",
          },
          wertungsklasseId: "",
          disziplinen: [],
        },
      ],
      staffeln: null,
    },
  }) satisfies Registrierung;

const formSchema = registrierungSchema;

export const RegistrierungsForm = ({ wettkampf }: { wettkampf: Wettkampf }) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultRegistrierung({ uid: wettkampf.uid }),
  });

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

  const onSubmit = async (values: z.infer<typeof formSchema>) => {};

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
                    Für welche Gliederung meldest du?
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
            <H4>Teilnehmer</H4>
            <Table className="min-w-[500px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="tn !p-1">Vorname</TableHead>
                  <TableHead className="tn !p-1">Nachname</TableHead>
                  <TableHead className="tn !p-1">Geburtsjahr</TableHead>
                  <TableHead className="tn !p-1">Geschlecht</TableHead>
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
                        <TableRow key={field.id}>
                          <TableCell className="tn !p-1">
                            <FormField
                              control={form.control}
                              name={`teilnehmer.starter.${index}.person.vorname`}
                              render={({ field }) => {
                                return <Input className="w-28" {...field} />;
                              }}
                            />
                          </TableCell>
                          <TableCell className="tn !p-1">
                            <FormField
                              control={form.control}
                              name={`teilnehmer.starter.${index}.person.nachname`}
                              render={({ field }) => {
                                return <Input className="w-28" {...field} />;
                              }}
                            />
                          </TableCell>
                          <TableCell className="tn !p-1">
                            <FormField
                              control={form.control}
                              name={`teilnehmer.starter.${index}.person.geburtsjahrgang`}
                              render={({ field }) => {
                                return (
                                  <>
                                    <Input
                                      className="w-24"
                                      {...numberFieldProps({
                                        field,
                                        displayZeroAsEmptyString: false,
                                        additionalOnChange: () => {
                                          form.setValue(
                                            `teilnehmer.starter.${index}.disziplinen`,
                                            [],
                                          );
                                        },
                                      })}
                                      min={1900}
                                      max={2100}
                                    />
                                    <FormMessage />
                                  </>
                                );
                              }}
                            />
                          </TableCell>
                          <TableCell className="tn !p-1">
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
                          <TableCell>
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
                        {/* <TableRow className="p-2 m-1">
                          <FancyMultiSelect
                            // items={disziplinenByJahrgang(tn.geburtsjahr)
                            //   .map(disziplinToMultiselectItem)
                            //   .filter(
                            //     (val) => !tn.disziplinen.includes(val.value),
                            //   )}
                            // selected={tn.disziplinen
                            //   .map(disziplinByKey)
                            //   .filter(Boolean)
                            //   .map((d) => disziplinToMultiselectItem(d!))}
                            // setSelected={(values) => {
                            //   const seen = new Set();
                            //   const deduplicated = values.filter((value) => {
                            //     if (seen.has(value.value)) {
                            //       return false;
                            //     }
                            //     seen.add(value.value);
                            //     return true;
                            //   });
                            //   if (
                            //     deduplicated.length >
                            //     anzahlDisziplinen(tn.geburtsjahr)
                            //   ) {
                            //     return;
                            //   }

                            //   set(
                            //     index,
                            //     "disziplinen",
                            //     deduplicated.map((d) => d.value),
                            //   );
                            // }}
                            items={[
                              {
                                value: 1,
                                label: "100m Hindernis",
                              },
                              {
                                value: 2,
                                label: "200m Hindernis",
                              },
                            ]}
                            selected={[
                              {
                                value: 2,
                                label: "200m Hindernis",
                              },
                            ]}
                            setSelected={() => {}}
                          />
                        </TableRow> */}
                      </>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={42}
                      className="text-center text-muted-foreground md:p-2"
                    >
                      Noch keine Teilnehmer
                    </TableCell>
                  </TableRow>
                )}
                <TableRow>
                  <TableCell className="tn !p-1 !pt-2" colSpan={6}>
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
                      }}
                    >
                      Teilnehmer hinzufügen
                    </IconButton>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </div>
      </StyledForm>
    </Form>
  );
};
