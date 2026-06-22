import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Gender } from "@/generated/prisma/enums";
import { format } from "date-fns";
import { Pen } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { IconButton } from "../ui/Button";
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
import { Separator } from "../ui/Separator";
import { calculateAge, parseDateInput } from "./NewAthleteForm";

const formSchema = z.object({
  name: z.string({
    required_error: "The full name is required.",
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
  address: z.object({
    addressLine1: z.string(),
    addressLine2: z.string(),
    zipCode: z.string(),
    city: z.string(),
    country: z.string(),
  }),
  orgEntryDate: z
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
});

export const AthleteDetailsForm = ({
  id,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  id: string;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const [age, setAge] = useState<number | null>(null);

  const utils = api.useContext();
  const { mutateAsync: athleteUpdate } = api.athlete.update.useMutation({
    onSettled: () => utils.athlete.getById.invalidate({ id }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues: {
      name: "",
      dateOfBirth: "",
      gender: Gender.UNKNOWN,
      address: {
        addressLine1: "",
        addressLine2: "",
        zipCode: "",
        city: "",
        country: "",
      },
      orgEntryDate: "",
    },
    resolver: zodResolver(formSchema),
  });
  const { dirtyFields, isDirty } = form.formState;

  const { data: athlete } = api.athlete.getById.useQuery(
    { id: id! },
    {
      enabled: !!id,
      onSuccess: (athlete) => {
        form.reset(
          {
            name: athlete?.name ?? "",
            dateOfBirth: athlete?.dateOfBirth,
            gender: athlete?.gender,
            address: {
              addressLine1: athlete?.address?.addressLine1 ?? "",
              addressLine2: athlete?.address?.addressLine2 ?? "",
              zipCode: athlete?.address?.zipCode ?? "",
              city: athlete?.address?.city ?? "",
              country: athlete?.address?.country ?? "",
            },
            orgEntryDate: athlete?.orgEntryDate,
          },
          { keepDirtyValues: Object.keys(dirtyFields).length > 0 },
        );
      },
    },
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    if (beforeSubmit) beforeSubmit();

    try {
      if (id) {
        await athleteUpdate({
          id,
          ...values,
        });
        form.reset(values);
      }
      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } catch (error) {
      // Handle the error (show an error message, etc.)
    } finally {
      setIsSubmitting(false);
      if (afterSubmit) afterSubmit();
    }
  };
  return (
    <Form {...form} key={`AthleteDetailsForm_${athlete?.id}`}>
      <StyledForm
        id="AthleteDetailsForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} disabled={isSubmitting} />
              </FormControl>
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
                    {form.watch("gender") === "FEMALE"
                      ? "Die Athletin"
                      : "Der Athlet"}{" "}
                    ist aktuell {age} Jahre alt.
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
                    value={field.value}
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
        <Separator />
        <FormField
          control={form.control}
          name="address.addressLine1"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Straße und Hausnummer</FormLabel>
              <FormControl>
                <Input {...field} disabled={isSubmitting} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex flex-row w-full gap-5">
          <FormField
            control={form.control}
            name="address.zipCode"
            render={({ field }) => (
              <FormItem className="w-24">
                <FormLabel>Postleitzahl</FormLabel>
                <FormControl>
                  <Input {...field} disabled={isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="address.city"
            render={({ field }) => (
              <FormItem className="flex-1 w-full">
                <FormLabel>Stadt</FormLabel>
                <FormControl>
                  <Input {...field} disabled={isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Separator />
        <FormField
          control={form.control}
          name="orgEntryDate"
          render={({ field }) => {
            const [value, setValue] = useState("");
            useEffect(() => {
              setValue(
                field.value ? format(new Date(field.value), "dd.MM.yyyy") : "",
              );
            }, [field.value]);

            return (
              <FormItem>
                <FormLabel>Eintritt in die Gliederung</FormLabel>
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
                <FormDescription>
                  {" "}
                  Wann ist{" "}
                  {form.watch("gender") === "FEMALE"
                    ? "die Athletin"
                    : "der Athlet"}{" "}
                  in die Gliederung eingetreten? (TT.MM.JJJJ)
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <IconButton
          icon={Pen}
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting || !isDirty}
          title="Submit"
          className="w-full md:w-auto"
        >
          Änderung speichern
        </IconButton>
      </StyledForm>
    </Form>
  );
};
