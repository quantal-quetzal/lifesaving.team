import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Gender } from "@prisma/client";
import { format } from "date-fns";
import { Pen } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { IconButton } from "../shadcn/Button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../shadcn/Form";
import { Input } from "../shadcn/Input";
import { RadioGroup, RadioGroupItem } from "../shadcn/RadioGroup";
import { Separator } from "../shadcn/Separator";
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
      }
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
});

export const AthleteDetailsForm = ({
  id,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  id: number;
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
    },
    resolver: zodResolver(formSchema),
  });

  const { data: athlete } = api.athlete.getById.useQuery(
    { id: id! },
    {
      enabled: !!id,
      onSuccess: (athlete) => {
        form.reset({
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
        });
      },
      staleTime: Infinity,
    }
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
                  field.value ? calculateAge(new Date(field.value)) : null
                );
            }, [field.value]);

            const [value, setValue] = useState("");
            useEffect(() => {
              setValue(
                field.value ? format(new Date(field.value), "dd.MM.yyyy") : ""
              );
            }, [field.value]);

            return (
              <FormItem>
                <FormLabel>Date of Birth</FormLabel>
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
                          : undefined
                      );
                    }}
                    type="text"
                    inputMode="numeric"
                    // pattern="[0-9]*"
                  />
                </FormControl>
                {age !== null && (
                  <FormDescription>
                    Your athlete is currently {age} years old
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
                <FormLabel>Gender</FormLabel>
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
                      <FormLabel className="font-normal">Male</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0 border border-input p-2 rounded">
                      <FormControl>
                        <RadioGroupItem value={Gender.FEMALE} />
                      </FormControl>
                      <FormLabel className="font-normal">Female</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0 border border-input p-2 rounded">
                      <FormControl>
                        <RadioGroupItem value={Gender.OTHER} />
                      </FormControl>
                      <FormLabel className="font-normal">Other</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0 border border-input p-2 rounded">
                      <FormControl>
                        <RadioGroupItem value={Gender.UNKNOWN} />
                      </FormControl>
                      <FormLabel className="font-normal">Unknown</FormLabel>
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
              <FormLabel>Street and house number</FormLabel>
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
                <FormLabel>ZIP Code</FormLabel>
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
                <FormLabel>City</FormLabel>
                <FormControl>
                  <Input {...field} disabled={isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <IconButton
          icon={Pen}
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting || !form.formState.isDirty}
          title="Submit"
          className="w-full md:w-auto"
        >
          Update Athlete
        </IconButton>
      </StyledForm>
    </Form>
  );
};
