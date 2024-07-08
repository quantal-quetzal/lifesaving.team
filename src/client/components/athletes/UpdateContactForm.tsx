// UpdateContactForm.tsx
import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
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

interface UpdateContactFormProps {
  contactId: bigint;
  athleteId?: bigint;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}

export const UpdateContactForm = ({
  contactId,
  athleteId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: UpdateContactFormProps) => {
  const utils = api.useContext();

  const { data: contact } = api.athlete.getContactId.useQuery({
    athleteContactId: contactId,
  });
  const { mutateAsync: updateAthleteContact } =
    api.athlete.updateAthleteContact.useMutation({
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

  useEffect(() => {
    if (contact) {
      form.setValue("name", contact.name);
      form.setValue("phone", contact.phones[0]?.number);
      form.setValue("email", contact.emails[0]?.email);
    }
  }, [contact, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      await updateAthleteContact({
        athleteContactId: contactId,
        ...values,
      });

      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm id="UpdateContactForm" onSubmit={form.handleSubmit(onSubmit)}>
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
