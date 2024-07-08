"use client";

import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/Form";
import { Input } from "../ui/Input";

const formSchema = z.object({
  name: z.string().nullish(),
  phone: z.string().nullish(),
  email: z.string().nullish(),
});

export const NewContactForm = ({
  athleteId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  athleteId?: bigint;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const utils = api.useContext();
  const { mutateAsync: createAthleteContact } =
    api.athlete.createAthleteContact.useMutation({
      onSuccess: () => {
        utils.athlete.getContactsByAthleteId.invalidate({ athleteId });
      },
    });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: null,
      email: null,
      phone: null,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      if (athleteId) {
        await createAthleteContact({
          athleteId,
          contact: values,
        });
      }

      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm id="NewContactForm" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name des Kontakts</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  onChange={(e) => {
                    const v = e.currentTarget.value;
                    field.onChange(v ?? null);
                  }}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefonnummer</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  onChange={(e) => {
                    const v = e.currentTarget.value;
                    field.onChange(v ?? null);
                  }}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-Mail-Adresse</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  onChange={(e) => {
                    const v = e.currentTarget.value;
                    field.onChange(v ?? null);
                  }}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </StyledForm>
    </Form>
  );
};
