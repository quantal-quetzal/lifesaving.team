"use client";

import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormLayoutContainer } from "../general/FormLayoutContainer";
import { StyledForm } from "../general/StyledForm";
import { Button } from "../ui/Button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/Form";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";

const formSchema = z.object({
  name: z.string(),
  description: z.string(),
});

export const TrainingGroupDetailsForm = ({
  trainingGroupId,
  organizationId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  trainingGroupId: string;
  organizationId: string;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const utils = api.useContext();
  const { data: trainingGroup } = api.trainingGroup.getById.useQuery({
    id: trainingGroupId!, organizationId,
  });
  const { mutateAsync: updateTrainingGroup } =
    api.trainingGroup.update.useMutation({
      onSuccess: () => { void utils.trainingGroup.invalidate(); void utils.trainingPlanning.list.invalidate(); },
    });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: trainingGroup ?? undefined,
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      if (!!values.name.trim()) {
        await updateTrainingGroup({ ...values, id: trainingGroupId });

        if (afterSuccessfulSubmit) afterSuccessfulSubmit();
      } else {
        form.setError("name", { message: "This group needs a nice name." });
      }
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };
  return (
    <div>
      <FormLayoutContainer>
        <Form {...form}>
          <StyledForm
            id="TrainingGroupDetailsForm"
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
                  <FormLabel>Beschreibung</FormLabel>
                  <FormControl>
                    <Textarea {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={!form.formState.isDirty}>
              Speichern
            </Button>
          </StyledForm>
        </Form>
      </FormLayoutContainer>
    </div>
  );
};
