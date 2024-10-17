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
import { requiredVolunteersCount } from "@/client/utils/wettkampf";
import { trpc } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { format } from "date-fns";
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
import { H6 } from "../typography/Typography";
import { Badge } from "../ui/Badge";
import { InputTags } from "../ui/input-tag";
import { Textarea } from "../ui/Textarea";
import { AbfrageModal } from "./AbfrageModal";
import { AbschnittModal, formatTime } from "./AbschnittModal";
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
  let submitter: HTMLButtonElement | undefined = undefined;

  if (nativeEvent) {
    if ("submitter" in nativeEvent) {
      submitter = nativeEvent.submitter as HTMLButtonElement | undefined;
    } else if ("target" in nativeEvent) {
      submitter = nativeEvent.target as HTMLButtonElement | undefined;
    }

    if (submitter?.name === "next") {
      nextStep();
    }
  }
};

const basicInfoSchema = z.object({
  name: z.string().min(1, "Bitte einen Namen für die Veranstaltung eingeben."),
  info: z.string(),
  website: z.string(),
  startDatum: z.date(),
  endeDatum: z.date().nullish(),
  typ: z.enum(["Einzel", "Staffel"]),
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
      info: hostedMeet.wettkampf.info ?? "",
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
          name="info"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Infotext</FormLabel>
              <FormDescription>
                Die Information des Wettkampfes so wie sie zu Beginn der
                Ausschreibung stehen soll.
              </FormDescription>
              <FormControl>
                <Textarea {...field} />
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

const abschnitteSchema = wettkampfSchema.pick({
  abschnitte: true,
});

export const StepAbschnitte = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { abschnitte },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = abschnitteSchema;
  type FormSchema = z.infer<typeof schema>;

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const [info, setInfo] = useState(abschnitte?.info ?? "");

  type T = NonNullable<NonNullable<FormSchema["abschnitte"]>["abschnitte"]>;
  const [selectedAbschnitte, setSelectedAbschnitte] = useState<T>(
    abschnitte?.abschnitte ?? [],
  );

  const save = async (event: BaseSyntheticEvent) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: {
        abschnitte: {
          info,
          abschnitte: selectedAbschnitte,
        },
      },
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <div>
      <div className="space-y-8">
        <div className="flex flex-col">
          <Label htmlFor="textarea-info" className="mb-3">
            Info
          </Label>
          <p className="text-sm text-muted-foreground mb-2">
            Informationtext zu den Abschnitten
          </p>
          <Textarea
            id="textarea-info"
            className="space-y-2"
            value={info}
            onChange={(e) => setInfo(e.currentTarget.value)}
          />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Datum</TableHead>
              <TableHead>Einlass</TableHead>
              <TableHead>
                Kampfrichter
                <br />
                Besprechung
              </TableHead>
              <TableHead>
                Team Manager
                <br />
                Besprechung
              </TableHead>
              <TableHead>Beginn</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {selectedAbschnitte.map((v, index) => {
              const datum = v.datum ? format(v.datum, "dd.MM.yyyy") : "";
              return (
                <TableRow key={`v_${index}`}>
                  <TableCell className="max-w-48 lg:max-w-[24rem]">
                    <span
                      className="block truncate whitespace-nowrap"
                      title={datum}
                    >
                      {datum}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[24rem]">
                    <span
                      className="block truncate whitespace-nowrap"
                      title={formatTime(v.einlass)}
                    >
                      {formatTime(v.einlass)}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[24rem]">
                    <span
                      className="block truncate whitespace-nowrap"
                      title={formatTime(v.kampfrichterbesprechung)}
                    >
                      {formatTime(v.kampfrichterbesprechung)}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[24rem]">
                    <span
                      className="block truncate whitespace-nowrap"
                      title={formatTime(v.teammanagerbesprechung)}
                    >
                      {formatTime(v.teammanagerbesprechung)}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[24rem]">
                    <span
                      className="block truncate whitespace-nowrap"
                      title={formatTime(v.beginn)}
                    >
                      {formatTime(v.beginn)}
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
                          NiceModal.show(AbschnittModal, {
                            onAbschnittAdded: (v) => {
                              const newSelectedWertungsklassen = [
                                ...selectedAbschnitte,
                              ];
                              if (index !== -1)
                                newSelectedWertungsklassen[index] = v;
                              else newSelectedWertungsklassen.push(v);
                              setSelectedAbschnitte(newSelectedWertungsklassen);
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
                          setSelectedAbschnitte(
                            selectedAbschnitte.filter((e, i) => i !== index),
                          );
                        }}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}

            <TableRow>
              <TableCell colSpan={6} className="table-cell">
                <div className="w-full flex flex-col gap-2 items-center justify-center">
                  <IconButton
                    icon={Plus}
                    title="Hinzufügen"
                    variant="outline"
                    onClick={() => {
                      NiceModal.show(AbschnittModal, {
                        onAbschnittAdded: (v) =>
                          setSelectedAbschnitte([...selectedAbschnitte, v]),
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
      </div>
      <div className="h-2"></div>
      <SaveAndNextButtonFooter isLoading={isLoading} onClick={save} />
    </div>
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
          name: veranstalter?.ansprechpartner?.name ?? "",
          email: veranstalter?.ansprechpartner?.email ?? "",
          tel: veranstalter?.ansprechpartner?.tel ?? "",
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

const ausrichterSchema = wettkampfSchema.pick({
  ausrichter: true,
});

export const StepAusrichter = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { ausrichter },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = ausrichterSchema;
  type FormSchema = z.infer<typeof schema>;

  const form = useForm<FormSchema>({
    defaultValues: {
      ausrichter: {
        name: ausrichter?.name ?? "",
        ansprechpartner: {
          name: ausrichter?.ansprechpartner?.name ?? "",
          email: ausrichter?.ansprechpartner?.email ?? "",
          tel: ausrichter?.ansprechpartner?.tel ?? "",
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
          name="ausrichter.name"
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
          name="ausrichter.ansprechpartner.name"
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
          name="ausrichter.ansprechpartner.email"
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
          name="ausrichter.ansprechpartner.tel"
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
        email: Array.isArray(meldung?.email)
          ? meldung?.email
          : !!meldung?.email
            ? [meldung?.email]
            : [],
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
              <FormDescription>
                Anmeldungen werden automatisch an diese Adressen geschickt.
                <br />
                Mehrere Adressen können durch Komma getrennt und "Enter"
                bestätigt eingeben werden.
              </FormDescription>
              <FormControl>
                <InputTags
                  value={
                    Array.isArray(field.value)
                      ? field.value
                      : !!field.value
                        ? [field.value]
                        : []
                  }
                  onChange={field.onChange}
                  placeholder=""
                  className="max-w-[500px]"
                  type="email"
                />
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
        info: teilnahmegebuehr?.info ?? "",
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
        <FormField
          control={form.control}
          name="teilnahmegebuehr.info"
          render={({ field }) => {
            return (
              <FormItem className="flex-1">
                <FormLabel>Info</FormLabel>
                <FormDescription>
                  Informationen zu Teilnahmegebühren
                </FormDescription>
                <FormControl>
                  <Textarea {...field} value={field.value ?? undefined} />
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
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

  const [info, setInfo] = useState(volunteers?.info ?? "");

  const [exampleCalculatorValue, setExampleCalculatorValue] = useState(8);

  const save = async (event: BaseSyntheticEvent) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: {
        volunteers: {
          info,
          anzahl: selectedVolunteers,
        },
      },
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <div>
      <div className="space-y-8">
        <div className="flex flex-col">
          <Label htmlFor="textarea-info" className="mb-3">
            Info
          </Label>
          <p className="text-sm text-muted-foreground mb-2">
            Informationtext zu den Volunteers
          </p>
          <Textarea
            id="textarea-info"
            className="space-y-2"
            value={info}
            onChange={(e) => setInfo(e.currentTarget.value)}
          />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Qualifi&shy;kation</TableHead>
              <TableHead>Mindestanz.</TableHead>
              <TableHead>Grundanz./Pauschal</TableHead>
              <TableHead>
                Zus. je Anzahl{" "}
                {hostedMeet.wettkampf.typ === "Staffel"
                  ? "Staffeln"
                  : "Starter"}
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
                <TableCell>{v.min}</TableCell>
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
              <TableCell colSpan={5} className="table-cell">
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
      </div>
      <div className="my-2">
        <H6>Beispiel-Rechner</H6>
        <div className="flex gap-2 items-baseline">
          <span className="text-sm">
            Anzahl{" "}
            {hostedMeet.wettkampf.typ === "Staffel" ? "Staffeln" : "Starter"}:
          </span>
          <Input
            className="inline w-20 text-center h-6"
            value={exampleCalculatorValue}
            onChange={(e) => {
              const output = parseInt(e.target.value, 10);
              const num = isNaN(output) ? 0 : output;
              setExampleCalculatorValue(num);
            }}
            min={0}
            type="number"
          />
        </div>
        <div className="block text-sm my-2">
          {requiredVolunteersCount({
            volunteers: { anzahl: selectedVolunteers },
            anzahlTeilnehmer: exampleCalculatorValue,
          }).map((v) => (
            <p>
              {v.requiredVolunteersCount}&times;{" "}
              {mapVolunteerQualification[v.qualification]}
            </p>
          ))}
        </div>
      </div>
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

const abfragenSchema = wettkampfSchema.pick({
  abfragen: true,
});

export const StepAbfragen = ({
  hostedMeet,
}: {
  hostedMeet: ParsedHostedMeet;
}) => {
  const {
    wettkampf: { abfragen },
  } = hostedMeet;

  const { nextStep } = useStepper();
  const schema = abfragenSchema;
  type FormSchema = z.infer<typeof schema>;

  const utils = trpc.useUtils();
  const { mutateAsync: updateHostedMeet, isLoading } =
    trpc.meet.updateHostedMeet.useMutation({
      onSettled: () => utils.meet.invalidate(),
    });

  const [selectedAbfragen, setSelectedAbfragen] = useState<
    NonNullable<NonNullable<FormSchema["abfragen"]>["abfragen"]>
  >(abfragen?.abfragen ?? []);

  const save = async (event: BaseSyntheticEvent) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: {
        abfragen: {
          abfragen: selectedAbfragen,
        },
      },
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  const typesMap = (type: string) => {
    switch (type) {
      case "text":
        return "Text";
      case "number":
        return "Zahl";
      case "boolean":
        return "Boolean";
      default:
        return type;
    }
  };

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Abfrage</TableHead>
            <TableHead>Typ</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {selectedAbfragen.map((v) => (
            <TableRow key={`v_${v.id}`}>
              <TableCell className="w-16">
                <span
                  className="block truncate whitespace-nowrap"
                  title={v.abfrage ?? undefined}
                >
                  {v.abfrage}
                </span>
              </TableCell>
              <TableCell className="max-w-48 lg:max-w-[24rem]">
                <span
                  className="block truncate whitespace-nowrap"
                  title={v.type}
                >
                  <Badge variant={"secondary"}>
                    {v.type ? typesMap(v.type) : ""}
                  </Badge>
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
                      NiceModal.show(AbfrageModal, {
                        onAbfrageAdded: (v) => {
                          const index = selectedAbfragen.findIndex(
                            (e) => e.id === v.id,
                          );
                          const newSelectedAbfragen = [...selectedAbfragen];
                          if (index !== -1) newSelectedAbfragen[index] = v;
                          else newSelectedAbfragen.push(v);
                          setSelectedAbfragen(newSelectedAbfragen);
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
                      setSelectedAbfragen(
                        selectedAbfragen.filter((e) => e.id !== v.id),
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
                    NiceModal.show(AbfrageModal, {
                      onAbfrageAdded: (v) =>
                        setSelectedAbfragen([...selectedAbfragen, v]),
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

  const [info, setInfo] = useState(wertungsklassen?.info ?? "");

  type T = NonNullable<
    NonNullable<FormSchema["wertungsklassen"]>["wertungsklassen"]
  >;
  const [selectedWertungsklassen, setSelectedWertungsklassen] = useState<T>(
    wertungsklassen?.wertungsklassen ?? [],
  );

  const save = async (event: BaseSyntheticEvent) => {
    await updateHostedMeet({
      id: hostedMeet.id,
      json: {
        wertungsklassen: {
          info,
          wertungsklassen: selectedWertungsklassen,
        },
      },
    });

    toastSuccess();
    conditionallyGoToNextStep({ event, nextStep });
  };

  return (
    <div>
      <div className="space-y-8">
        <div className="flex flex-col">
          <Label htmlFor="textarea-info" className="mb-3">
            Info
          </Label>
          <p className="text-sm text-muted-foreground mb-2">
            Informationtext zu den Wertungsklassen
          </p>
          <Textarea
            id="textarea-info"
            className="space-y-2"
            value={info}
            onChange={(e) => setInfo(e.currentTarget.value)}
          />
        </div>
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
              let jahrgaenge;
              if (v.juengsterGeburtsjahrgang && v.aeltesterGeburtsjahrgang) {
                jahrgaenge = `${v.juengsterGeburtsjahrgang} bis ${v.aeltesterGeburtsjahrgang}`;
              } else if (v.juengsterGeburtsjahrgang) {
                jahrgaenge = `ab ${v.juengsterGeburtsjahrgang}`;
              } else if (v.aeltesterGeburtsjahrgang) {
                jahrgaenge = `bis ${v.aeltesterGeburtsjahrgang}`;
              }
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
                            selectedWertungsklassen.filter(
                              (e) => e.id !== v.id,
                            ),
                          );
                        }}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}

            <TableRow>
              <TableCell colSpan={5} className="table-cell">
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
      </div>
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
