"use client";

import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Gender } from "@/generated/prisma/enums";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { Checkbox } from "../ui/Checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/Form";
import { Input } from "../ui/Input";
import { RadioGroup, RadioGroupItem } from "../ui/RadioGroup";

const formSchema = z.object({
  name: z.string({
    required_error: "Vollständiger Name des Athleten wird benötigt",
  }),
  dateOfBirth: z
    .string()
    .refine(
      (value) => {
        const regExp = /^(\d{4})-(\d{2})-(\d{2})$/;
        return regExp.test(value);
      },
      {
        message:
          "Invalid date format. Date must be in ISO 8601 format (YYYY-MM-DD).",
      },
    )
    .optional(),
  gender: z.nativeEnum(Gender),
  addToTrainingGroup: z.boolean().nullable(),
});

export const parseDateInput = (dateOfBirth: string) => {
  let parsedDate;

  if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(dateOfBirth)) {
    const parts = dateOfBirth.split(".");

    if (parts.length < 3) {
      return null;
    }
    const [day, month, year] = parts;
    parsedDate = new Date(
      Date.UTC(parseInt(year!), parseInt(month!) - 1, parseInt(day!)),
    );
  } else if (/^\d{1,2}\.\d{1,2}\.\d{2}$/.test(dateOfBirth)) {
    const parts = dateOfBirth.split(".");
    if (parts.length < 3) {
      return null;
    }
    const [day, month, year] = parts;

    let extrapolatedYear = parseInt(year!);
    extrapolatedYear =
      extrapolatedYear > 50
        ? 1900 + extrapolatedYear!
        : 2000 + extrapolatedYear!;

    parsedDate = new Date(
      Date.UTC(extrapolatedYear, parseInt(month!) - 1, parseInt(day!)),
    );
  } else if (/^\d{8}$/.test(dateOfBirth)) {
    parsedDate = new Date(
      Date.UTC(
        parseInt(dateOfBirth.substring(4, 8), 10),
        parseInt(dateOfBirth.substring(2, 4), 10) - 1,
        parseInt(dateOfBirth.substring(0, 2), 10),
      ),
    );
  } else if (/^\d{6}$/.test(dateOfBirth)) {
    let year = parseInt(dateOfBirth.substring(4, 6), 10);
    year = year > 50 ? 1900 + year : 2000 + year;

    parsedDate = new Date(
      Date.UTC(
        year,
        parseInt(dateOfBirth.substring(2, 4), 10) - 1,
        parseInt(dateOfBirth.substring(0, 2), 10),
      ),
    );
  }

  return parsedDate;
};

export const calculateAge = (dateOfBirth: Date) => {
  if (!dateOfBirth) return null;

  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const m = today.getMonth() - dateOfBirth.getMonth();

  if (m < 0 || (m === 0 && today.getDate() < dateOfBirth.getDate())) {
    age--;
  }
  return age;
};

export const NewAthleteForm = ({
  trainingGroupId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  trainingGroupId?: string;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const utils = api.useContext();
  const { mutateAsync: createAthlete } = api.athlete.create.useMutation({
    onSuccess: () => {
      utils.athlete.allAthletes.invalidate();
      utils.trainingGroup.invalidate();
    },
  });

  const [age, setAge] = useState<number | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      dateOfBirth: undefined,
      gender: Gender.UNKNOWN,
      addToTrainingGroup: !!trainingGroupId,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      // Pass the ISO formatted date to createAthlete
      await createAthlete({
        ...values,
        trainingGroupId: values.addToTrainingGroup
          ? trainingGroupId
          : undefined,
      });

      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm id="NewAthleteForm" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vollständiger Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>Vollständiger Name des Athleten</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dateOfBirth"
          render={({ field }) => {
            useEffect(() => {
              if (field.value)
                setAge(
                  field.value ? calculateAge(new Date(field.value)) : null,
                );
            }, [field.value]);

            const [value, setValue] = useState("");
            useEffect(() => {
              setValue(
                field.value ? format(new Date(field.value), "dd.MM.yyyy") : "",
              );
            }, [field.value]);

            return (
              <FormItem>
                <FormLabel>Geburtsdatum</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={value}
                    onChange={(e) => setValue(e.currentTarget.value)}
                    onBlur={() => {
                      const parsedDate = parseDateInput(value);
                      field.onChange(
                        parsedDate
                          ? parsedDate.toISOString().split("T")[0]
                          : undefined,
                      );
                    }}
                    type="text"
                    inputMode="numeric"
                    // pattern="[0-9]*"
                  />
                </FormControl>
                {age !== null && (
                  <FormDescription>
                    Dein Athlet ist aktuell {age} Jahre alt.
                  </FormDescription>
                )}
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="gender"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Geschlecht</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={(v) => field.onChange(v as Gender)}
                    defaultValue={field.value}
                    className="flex flex-row flex-wrap gap-2"
                  >
                    <FormItem className="flex items-center space-x-3 space-y-0 border border-input p-2 rounded">
                      <FormControl>
                        <RadioGroupItem value={Gender.MALE} />
                      </FormControl>
                      <FormLabel className="font-normal">männl.</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0 border border-input p-2 rounded">
                      <FormControl>
                        <RadioGroupItem value={Gender.FEMALE} />
                      </FormControl>
                      <FormLabel className="font-normal">weibl.</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0 border border-input p-2 rounded">
                      <FormControl>
                        <RadioGroupItem value={Gender.OTHER} />
                      </FormControl>
                      <FormLabel className="font-normal">divers</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0 border border-input p-2 rounded">
                      <FormControl>
                        <RadioGroupItem value={Gender.UNKNOWN} />
                      </FormControl>
                      <FormLabel className="font-normal">unbekannt</FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        {!!trainingGroupId && (
          <FormField
            control={form.control}
            name="addToTrainingGroup"
            render={({ field }) => {
              const anrede =
                form.watch("gender") === "FEMALE"
                  ? "Die Athletin"
                  : "Der Athlet";
              return (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow">
                  <FormControl>
                    <Checkbox
                      checked={!!field.value}
                      onCheckedChange={(checked) => field.onChange(!!checked)}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Zur Trainingsgruppe hinzufügen</FormLabel>
                    <FormDescription>{`${anrede} wird direkt als Mitglied dieser Trainingsgruppe hinzugefügt.`}</FormDescription>
                  </div>
                </FormItem>
              );
            }}
          />
        )}
      </StyledForm>
    </Form>
  );
};
