"use client";

import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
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
import { Textarea } from "../ui/Textarea";

const formSchema = z.object({
  name: z.string().min(1),
  description: z.string().default(""),
});

export const NewTrainingGroupForm = ({
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const utils = api.useContext();
  const { mutateAsync: createTrainingGroup } =
    api.trainingGroup.create.useMutation({
      onSuccess: () => utils.trainingGroup.allTrainingGroups.invalidate(),
    });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      if (!!values.name.trim()) {
        await createTrainingGroup(values);

        if (afterSuccessfulSubmit) afterSuccessfulSubmit();
      } else {
        form.setError("name", {
          message: "Diese Gruppe braucht einen schönen Namen.",
        });
      }
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm
        id="NewTrainingGroupForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Gruppenname</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Gruppenbeschreibung{" "}
                <span className="text-muted-foreground">(optional)</span>
              </FormLabel>
              <FormControl>
                <Textarea {...field} />
              </FormControl>
              <FormDescription>
                Beschreibe kurz, wer normalerweise in dieser Gruppe schwimmt,
                wie alt die Athleten sind und was ihr Hauptziel ist.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </StyledForm>
    </Form>
  );
};
