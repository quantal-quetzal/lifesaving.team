"use client";

import { DateInput } from "@/client/components/DateInput";
import { StyledForm } from "@/client/components/general/StyledForm";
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
import { useStepper } from "@/client/components/ui/stepper";
import { toast } from "@/client/components/ui/useToast";
import {
  volunteerAnzahlSchema,
  wettkampfSchema,
} from "@/server/competitions/competitionSchema";
import { zodResolver } from "@hookform/resolvers/zod";

import { VolunteerModal } from "@/client/components/hostedMeet/VolunteerModal";
import { Checkbox } from "@/client/components/ui/Checkbox";
import { Label } from "@/client/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/Table";
import { trpc } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { ArrowRight, Pen, Plus, Save, Trash } from "lucide-react";
import {
  BaseSyntheticEvent,
  MouseEventHandler,
  useEffect,
  useState,
} from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { ParsedHostedMeet } from "../../../app/app/meet/host/hostedMeetUtils";
import { DisziplinenModal } from "./DisziplinenModal";
import { WertungsklassenModal } from "./WertungsklassenModal";

const toastSuccess = () => toast({ title: "Gespeichert", variant: "success" });

const conditionallyGoToNextStep = ({
  event,
  nextStep,
}: {
  event?: BaseSyntheticEvent<object, any, any>;
  nextStep: () => void;
}) => {
  const nativeEvent = event?.nativeEvent;
  if (nativeEvent && "submitter" in nativeEvent) {
    const submitter = nativeEvent.submitter as HTMLButtonElement | undefined;
    if (submitter?.name === "next") {
      nextStep();
    }
  }
};

const basicInfoSchema = z.object({
  name: z.string().min(1, "Bitte einen Namen für die Veranstaltung eingeben."),
  website: z.string(),
  startDatum: z.date(),
  endeDatum: z.date().nullish(),
  typ: z.enum(["Einzel", "Staffel", "sonstiger"]),
});

export const StepBasicInfo = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const { nextStep } = useStepper();

  const form = useForm<z.infer<typeof basicInfoSchema>>({
    defaultValues: {
      name: hostedMeet.wettkampf.name,
      website: hostedMeet.wettkampf.website ?? "",
      startDatum: hostedMeet.wettkampf.startDatum,
      endeDatum: hostedMeet.wettkampf.endeDatum ?? null,
      typ: hostedMeet.wettkampf.typ ?? "Einzel",
    },
    resolver: zodResolver(basicInfoSchema),
  });

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const onSubmit: SubmitHandler<z.infer<typeof basicInfoSchema>> = async (
    values,
    event,
  ) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: values,
      startDate: values.startDatum,
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <Form {...form}>
      <StyledForm
        id="BasicInfoForm"
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full max-w-lg"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name der Veranstaltung</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="typ"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Wettkampftyp</FormLabel>
              <Select
                onValueChange={(v) => field.onChange(v as any)}
                defaultValue={field.value ?? undefined}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {["Einzel", "Staffel", "sonstiger"].map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="startDatum"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>(Start-)Datum der Veranstaltung</FormLabel>
                <FormControl>
                  <DateInput value={field.value} onChange={field.onChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="website"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Website{" "}
                <span className="text-muted-foreground">(optional)</span>
              </FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SaveAndNextButtonFooter isLoading={isLoading} />
      </StyledForm>
    </Form>
  );
};

const equipmentSchema = wettkampfSchema.pick({
  bahnlaenge: true,
  zeitmessung: true,
});

export const StepEquipment = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const { nextStep } = useStepper();

  const form = useForm<z.infer<typeof equipmentSchema>>({
    defaultValues: {
      bahnlaenge: hostedMeet.wettkampf.bahnlaenge ?? "25m",
      zeitmessung: hostedMeet.wettkampf.zeitmessung ?? "Handzeit",
    },
    resolver: zodResolver(equipmentSchema),
  });

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const onSubmit: SubmitHandler<z.infer<typeof equipmentSchema>> = async (
    values,
    event,
  ) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: values,
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <Form {...form}>
      <StyledForm
        id="BasicInfoForm"
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full max-w-lg"
      >
        <FormField
          control={form.control}
          name="bahnlaenge"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bahnlänge</FormLabel>
              <Select
                onValueChange={(v) => field.onChange(v as any)}
                defaultValue={field.value ?? undefined}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {[
                      "Freiwasser",
                      "16.66m",
                      "20m",
                      "25m",
                      "33.33m",
                      "50m",
                      "andere",
                    ].map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="zeitmessung"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Zeitmessung</FormLabel>
              <Select
                onValueChange={(v) => field.onChange(v as any)}
                defaultValue={field.value ?? undefined}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {["Handzeit", "Automatisch", "Halbautomatisch"].map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <SaveAndNextButtonFooter isLoading={isLoading} />
      </StyledForm>
    </Form>
  );
};

const veranstaltungsortSchema = wettkampfSchema.pick({
  veranstaltungsort: true,
});

export const StepVeranstaltungsort = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { veranstaltungsort },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = veranstaltungsortSchema;
  type FormSchema = z.infer<typeof schema>;

  const form = useForm<FormSchema>({
    defaultValues: {
      veranstaltungsort: {
        name: veranstaltungsort?.name ?? "",
        adressZeile1: veranstaltungsort?.adressZeile1 ?? "",
        adressZeile2: veranstaltungsort?.adressZeile2 ?? "",
        plz: veranstaltungsort?.plz ?? "",
        ort: veranstaltungsort?.ort ?? "",
      },
    },
    resolver: zodResolver(schema),
  });

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const onSubmit: SubmitHandler<FormSchema> = async (values, event) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: values,
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <Form {...form}>
      <StyledForm
        id="BasicInfoForm"
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full max-w-lg"
      >
        <FormField
          control={form.control}
          name="veranstaltungsort.name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name des Veranstaltungsorts</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
              <FormDescription>
                zum Beispiel der Name der Schwimmhalle
              </FormDescription>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="veranstaltungsort.adressZeile1"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Straße und Hausnummer</FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="veranstaltungsort.adressZeile2"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Adresszusatz</FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex gap-2">
          <FormField
            control={form.control}
            name="veranstaltungsort.plz"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Postleitzahl</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    className="w-[120px]"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="veranstaltungsort.ort"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Ort</FormLabel>
                <FormControl>
                  <Input {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SaveAndNextButtonFooter isLoading={isLoading} />
      </StyledForm>
    </Form>
  );
};

const veranstalterSchema = wettkampfSchema.pick({
  veranstalter: true,
});

export const StepVeranstalter = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { veranstalter },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = veranstalterSchema;
  type FormSchema = z.infer<typeof schema>;

  const form = useForm<FormSchema>({
    defaultValues: {
      veranstalter: {
        name: veranstalter?.name ?? "",
        ansprechpartner: {
          name: veranstalter?.ansprechpartner.name ?? "",
          email: veranstalter?.ansprechpartner.name ?? "",
          tel: veranstalter?.ansprechpartner.name ?? "",
        },
      },
    },
    resolver: zodResolver(schema),
  });

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const onSubmit: SubmitHandler<FormSchema> = async (values, event) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: values,
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <Form {...form}>
      <StyledForm
        id="BasicInfoForm"
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full max-w-lg"
      >
        <FormField
          control={form.control}
          name="veranstalter.name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Name der veranstaltenden Person oder Organisation
              </FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="veranstalter.ansprechpartner.name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name des Ansprechpartners</FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="veranstalter.ansprechpartner.email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-Mail-Adresse des Ansprechpartners</FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="veranstalter.ansprechpartner.tel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefonnummer des Ansprechpartners</FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SaveAndNextButtonFooter isLoading={isLoading} />
      </StyledForm>
    </Form>
  );
};

const meldungSchema = wettkampfSchema.pick({
  meldung: true,
});

export const StepMeldung = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { meldung },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = meldungSchema;
  type FormSchema = z.infer<typeof schema>;

  const form = useForm<FormSchema>({
    defaultValues: {
      meldung: {
        meldeschluss: meldung?.meldeschluss ?? new Date(),
        email: meldung?.email ?? "",
      },
    },
    resolver: zodResolver(schema),
  });

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const onSubmit: SubmitHandler<FormSchema> = async (values, event) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: values,
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <Form {...form}>
      <StyledForm
        id="BasicInfoForm"
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full max-w-lg"
      >
        <FormField
          control={form.control}
          name="meldung.meldeschluss"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Meldeschluss</FormLabel>
              <FormControl>
                <DateInput value={field.value} onChange={field.onChange} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="meldung.email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-Mail-Adresse für die Meldung</FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} type="email" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SaveAndNextButtonFooter isLoading={isLoading} />
      </StyledForm>
    </Form>
  );
};

const teilnahmegebuehrSchema = wettkampfSchema.pick({
  teilnahmegebuehr: true,
});

export const StepTeilnahmegebuehr = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { teilnahmegebuehr },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = teilnahmegebuehrSchema;
  type FormSchema = z.infer<typeof schema>;

  const form = useForm<FormSchema>({
    defaultValues: {
      teilnahmegebuehr: {
        typ: teilnahmegebuehr?.typ ?? "gebuehrProTeilnehmer",
        gebuehr: teilnahmegebuehr?.gebuehr ?? 0,
        grundgebuehr: teilnahmegebuehr?.grundgebuehr ?? 0,
        maxTeilnahmegebuehr: teilnahmegebuehr?.maxTeilnahmegebuehr ?? 0,
      },
    },
    resolver: zodResolver(schema),
  });

  const [maxTeilnahmeGebuehrSet, setMaxTeilnahmeGebuehrSet] = useState(
    !!teilnahmegebuehr?.maxTeilnahmegebuehr,
  );
  useEffect(() => {
    setMaxTeilnahmeGebuehrSet(!!teilnahmegebuehr?.maxTeilnahmegebuehr);
  }, [teilnahmegebuehr?.maxTeilnahmegebuehr]);

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const onSubmit: SubmitHandler<FormSchema> = async (values, event) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: {
        teilnahmegebuehr: values.teilnahmegebuehr?.typ
          ? {
              ...values.teilnahmegebuehr,
              maxTeilnahmegebuehr: maxTeilnahmeGebuehrSet
                ? values.teilnahmegebuehr?.maxTeilnahmegebuehr
                : null,
            }
          : null,
      },
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <Form {...form}>
      <StyledForm
        id="BasicInfoForm"
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full max-w-lg"
      >
        <div className="flex gap-4">
          <FormField
            control={form.control}
            name="teilnahmegebuehr.gebuehr"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Gebühr</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    {...numberFieldProps({
                      field,
                      displayZeroAsEmptyString: false,
                    })}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="teilnahmegebuehr.typ"
            render={({ field }) => (
              <FormItem className="w-40">
                <FormLabel>Gebührenart</FormLabel>
                <Select
                  onValueChange={(v) => field.onChange(v as any)}
                  defaultValue={field.value ?? undefined}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {[
                        {
                          label:
                            hostedMeet.wettkampf.typ === "Staffel"
                              ? "pro Staffel"
                              : "pro Teilnehmer",
                          value: "gebuehrProTeilnehmer",
                        },
                        { label: "pro Start", value: "gebuehrProStart" },
                      ].map((v) => (
                        <SelectItem key={v.value} value={v.value}>
                          {v.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="teilnahmegebuehr.grundgebuehr"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>Grundgebühr</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps({
                    field,
                    displayZeroAsEmptyString: false,
                  })}
                />
              </FormControl>
              <FormMessage />
              <FormDescription>
                Eine Gebühr die zusätzlich, unabhängig von der Zahl der Starts
                oder Teilnehmer gezahlt werden.
              </FormDescription>
            </FormItem>
          )}
        />
        <div className="h-4"></div>

        <FormItem className="flex-1">
          <Label className="flex gap-2">
            <Checkbox
              checked={maxTeilnahmeGebuehrSet}
              onCheckedChange={(e) => setMaxTeilnahmeGebuehrSet(!!e)}
            />
            Teilnahmegebühren auf maximalen Betrag deckeln.
          </Label>
        </FormItem>
        {maxTeilnahmeGebuehrSet && (
          <FormField
            control={form.control}
            name="teilnahmegebuehr.maxTeilnahmegebuehr"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Maximale Teilnahmegebühr</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    {...numberFieldProps({
                      field,
                      displayZeroAsEmptyString: false,
                    })}
                  />
                </FormControl>
                <FormMessage />
                <FormDescription>
                  Hierdurch wird die maximale Gesamtgebühr (Grundgebühr +
                  Gebühr) pro Meldung gedeckelt. Eine Gliederung zahlt
                  entsprechend nur maximal diesen Betrag.
                </FormDescription>
              </FormItem>
            )}
          />
        )}
        <SaveAndNextButtonFooter isLoading={isLoading} />
      </StyledForm>
    </Form>
  );
};

const volunteersSchema = wettkampfSchema.pick({
  volunteers: true,
});

const mapVolunteerQualification: Record<
  z.infer<typeof volunteerAnzahlSchema>["qualifikation"],
  string
> = {
  helfer: "Helfer",
  kampfrichter_beliebig: "KaRi bel.",
  kampfrichter_f1: "KaRi F1",
  kampfrichter_e1: "KaRi E1",
  kampfrichter_d1: "KaRi D1",
  kampfrichter_e3: "KaRi E3",
  kampfrichter_d3: "KaRi D3",
};

export const StepVolunteers = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { volunteers },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = volunteersSchema;
  type FormSchema = z.infer<typeof schema>;

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const [selectedVolunteers, setSelectedVolunteers] = useState<
    NonNullable<FormSchema["volunteers"]>["anzahl"]
  >(volunteers?.anzahl ?? []);

  const save = async (event: BaseSyntheticEvent) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: {
        volunteers: {
          anzahl: selectedVolunteers,
        },
      },
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Qualifi&shy;kation</TableHead>
            <TableHead>Grundanz./Pauschal</TableHead>
            <TableHead>
              Zus. je Anzahl{" "}
              {hostedMeet.wettkampf.typ === "Staffel" ? "Staffeln" : "Starter"}
            </TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {selectedVolunteers.map((v, index) => (
            <TableRow key={`v_${index}`}>
              <TableCell>
                {mapVolunteerQualification[v.qualifikation]}
              </TableCell>
              <TableCell>{v.grundanzahl_pauschal}</TableCell>
              <TableCell>{v.zusaetzlichJeAnzahlTeilnehmer}</TableCell>
              <TableCell>
                <IconButton
                  variant={"ghost"}
                  size={"xs"}
                  icon={Trash}
                  title="Löschen"
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    setSelectedVolunteers(
                      selectedVolunteers.filter((_, i) => i !== index),
                    );
                  }}
                />
              </TableCell>
            </TableRow>
          ))}

          <TableRow>
            <TableCell colSpan={4} className="table-cell">
              <div className="w-full flex flex-col gap-2 items-center justify-center">
                <IconButton
                  icon={Plus}
                  title="Hinzufügen"
                  variant="outline"
                  onClick={() => {
                    NiceModal.show(VolunteerModal, {
                      staffel: hostedMeet.wettkampf.typ === "Staffel",
                      onVolunteerAdded: (v) =>
                        setSelectedVolunteers([...selectedVolunteers, v]),
                    });
                  }}
                >
                  Hinzufügen
                </IconButton>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <div className="h-2"></div>
      <SaveAndNextButtonFooter isLoading={isLoading} onClick={save} />
    </div>
  );
};

const disziplinenSchema = wettkampfSchema.pick({
  disziplinen: true,
});

export const StepDisziplinen = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { disziplinen },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = disziplinenSchema;
  type FormSchema = z.infer<typeof schema>;

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const [selectedDisziplinen, setSelectedDisziplinen] = useState<
    NonNullable<FormSchema["disziplinen"]>
  >(disziplinen ?? []);

  const save = async (event: BaseSyntheticEvent) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: {
        disziplinen: selectedDisziplinen,
      },
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Strecke</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="hidden lg:table-cell ">
              Beschreibung
            </TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {selectedDisziplinen.map((v) => (
            <TableRow key={`v_${v.id}`}>
              <TableCell className="w-16">
                <span
                  className="block truncate whitespace-nowrap"
                  title={v.strecke ?? undefined}
                >
                  {v.strecke}
                </span>
              </TableCell>
              <TableCell className="max-w-48 lg:max-w-[24rem]">
                <span
                  className="block truncate whitespace-nowrap"
                  title={v.name}
                >
                  {v.name}
                </span>
              </TableCell>
              <TableCell className="hidden lg:table-cell max-w-[24rem]">
                <span
                  className="block truncate whitespace-nowrap"
                  title={v.beschreibung ?? undefined}
                >
                  {v.beschreibung}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <IconButton
                    variant={"ghost"}
                    size={"xs"}
                    icon={Pen}
                    title="Bearbeiten"
                    className=""
                    onClick={() => {
                      NiceModal.show(DisziplinenModal, {
                        onDisziplinAdded: (v) => {
                          const index = selectedDisziplinen.findIndex(
                            (e) => e.id === v.id,
                          );
                          const newSelectedDisziplinen = [
                            ...selectedDisziplinen,
                          ];
                          if (index !== -1) newSelectedDisziplinen[index] = v;
                          else newSelectedDisziplinen.push(v);
                          setSelectedDisziplinen(newSelectedDisziplinen);
                        },
                        wettkampf: hostedMeet.wettkampf,
                        edit: v,
                      });
                    }}
                  />
                  <IconButton
                    variant={"ghost"}
                    size={"xs"}
                    icon={Trash}
                    title="Löschen"
                    className="text-destructive hover:text-destructive"
                    onClick={() => {
                      setSelectedDisziplinen(
                        selectedDisziplinen.filter((e) => e.id !== v.id),
                      );
                    }}
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}

          <TableRow>
            <TableCell colSpan={4} className="table-cell">
              <div className="w-full flex flex-col gap-2 items-center justify-center">
                <IconButton
                  icon={Plus}
                  title="Hinzufügen"
                  variant="outline"
                  onClick={() => {
                    NiceModal.show(DisziplinenModal, {
                      onDisziplinAdded: (v) =>
                        setSelectedDisziplinen([...selectedDisziplinen, v]),
                      wettkampf: hostedMeet.wettkampf,
                    });
                  }}
                >
                  Hinzufügen
                </IconButton>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <div className="h-2"></div>
      <SaveAndNextButtonFooter isLoading={isLoading} onClick={save} />
    </div>
  );
};

const wertungsklassenSchema = wettkampfSchema.pick({
  wertungsklassen: true,
});

export const StepWertungsklassen = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { wertungsklassen },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = wertungsklassenSchema;
  type FormSchema = z.infer<typeof schema>;

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const [selectedWertungsklassen, setSelectedWertungsklassen] = useState<
    NonNullable<FormSchema["wertungsklassen"]>
  >(wertungsklassen ?? []);

  const save = async (event: BaseSyntheticEvent) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: {
        wertungsklassen: selectedWertungsklassen,
      },
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="hidden lg:table-cell ">
              Ge&shy;schlech&shy;ter
            </TableHead>
            <TableHead>Form</TableHead>
            <TableHead>Jahr&shy;gänge (einschl.)</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {selectedWertungsklassen.map((v) => {
            const jahrgaenge = [
              v.juensterGeburtsjahrgang,
              v.aeltesterGeburtsjahrgang,
            ]
              .filter(Boolean)
              .join(" bis ");
            return (
              <TableRow key={`v_${v.id}`}>
                <TableCell className="max-w-48 lg:max-w-[24rem]">
                  <span
                    className="block truncate whitespace-nowrap"
                    title={v.name}
                  >
                    {v.name}
                  </span>
                </TableCell>
                <TableCell className="hidden lg:table-cell max-w-[24rem]">
                  <span
                    className="block truncate whitespace-nowrap"
                    title={v.geschlechtergetrennt ?? undefined}
                  >
                    {v.geschlechtergetrennt}
                  </span>
                </TableCell>
                <TableCell className="hidden lg:table-cell max-w-[24rem]">
                  <span
                    className="block truncate whitespace-nowrap"
                    title={v.form ?? undefined}
                  >
                    {v.form}
                  </span>
                </TableCell>
                <TableCell className="hidden lg:table-cell max-w-[24rem]">
                  <span
                    className="block truncate whitespace-nowrap"
                    title={jahrgaenge}
                  >
                    {jahrgaenge}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <IconButton
                      variant={"ghost"}
                      size={"xs"}
                      icon={Pen}
                      title="Bearbeiten"
                      className=""
                      onClick={() => {
                        NiceModal.show(WertungsklassenModal, {
                          onWertungsklasseAdded: (v) => {
                            const index = selectedWertungsklassen.findIndex(
                              (e) => e.id === v.id,
                            );
                            const newSelectedWertungsklassen = [
                              ...selectedWertungsklassen,
                            ];
                            if (index !== -1)
                              newSelectedWertungsklassen[index] = v;
                            else newSelectedWertungsklassen.push(v);
                            setSelectedWertungsklassen(
                              newSelectedWertungsklassen,
                            );
                          },
                          wettkampf: hostedMeet.wettkampf,
                          edit: v,
                        });
                      }}
                    />
                    <IconButton
                      variant={"ghost"}
                      size={"xs"}
                      icon={Trash}
                      title="Löschen"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        setSelectedWertungsklassen(
                          selectedWertungsklassen.filter((e) => e.id !== v.id),
                        );
                      }}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}

          <TableRow>
            <TableCell colSpan={4} className="table-cell">
              <div className="w-full flex flex-col gap-2 items-center justify-center">
                <IconButton
                  icon={Plus}
                  title="Hinzufügen"
                  variant="outline"
                  onClick={() => {
                    NiceModal.show(WertungsklassenModal, {
                      onWertungsklasseAdded: (v) =>
                        setSelectedWertungsklassen([
                          ...selectedWertungsklassen,
                          v,
                        ]),
                      wettkampf: hostedMeet.wettkampf,
                    });
                  }}
                >
                  Hinzufügen
                </IconButton>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <div className="h-2"></div>
      <SaveAndNextButtonFooter isLoading={isLoading} onClick={save} />
    </div>
  );
};

const SaveAndNextButtonFooter = ({
  isLoading,
  onClick,
}: {
  isLoading: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}) => {
  return (
    <>
      <div className="h-4"></div>
      <div className="flex gap-2">
        <IconButton
          type="submit"
          icon={Save}
          title="Speichern"
          size="sm"
          variant={"outline"}
          loading={isLoading}
          disabled={isLoading}
          name="save"
          onClick={onClick}
        >
          Speichern
        </IconButton>
        <IconButton
          type="submit"
          icon={ArrowRight}
          title="Weiter"
          size="sm"
          loading={isLoading}
          disabled={isLoading}
          name="next"
          onClick={onClick}
        >
          Weiter
        </IconButton>
      </div>
    </>
  );
};

export default null;
