"use client";

import { useDebounce } from "@/client/hooks/useDebounce";
import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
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
} from "../shadcn/Form";
import { Input } from "../shadcn/Input";
import { Textarea } from "../shadcn/Textarea";

const formSchema = z.object({
  name: z.string(),
  description: z.string(),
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
  const {
    mutateAsync: getGroupNameRecommendations,
    data: groupNameRecommendations,
  } = api.trainingGroup.groupNameRecommendations.useMutation();

  const [recommendations, setRecommendations] = useState<string[]>([]);
  useEffect(() => {
    if (groupNameRecommendations) setRecommendations(groupNameRecommendations);
  }, [groupNameRecommendations]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const debouncedDescriptionValue = useDebounce(
    form.getValues().description,
    3000
  );
  useEffect(() => {
    if (debouncedDescriptionValue) {
      getGroupNameRecommendations({
        description: debouncedDescriptionValue,
      });
    }
  }, [debouncedDescriptionValue]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      if (!!values.name.trim()) {
        await createTrainingGroup(values);

        if (afterSuccessfulSubmit) afterSuccessfulSubmit();
      } else {
        form.setError("name", {
          message:
            "This group needs a nice name. Why don't you pick one from the recommendations.",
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
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Group Description</FormLabel>
              <FormControl>
                <Textarea {...field} />
              </FormControl>
              <FormDescription>
                Quickly write who usually swims in this group, how old the
                athletes are and what there main goal is.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Group Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                {!!recommendations && (
                  <div className="flex w-full flex-col gap-2 gap-x-2 text-sm text-muted-foreground duration-500">
                    Use your own name or one of these recommendations
                    <div className="animate-in fade-in-0 zoom-in-50 slide-in-from-left-1/2 fill-mode-both flex flex-row flex-wrap gap-2 ">
                      {recommendations.map((recommendation, index) => (
                        <button
                          key={`recommendation_index_${index}`}
                          type="button"
                          className="rounded-lg border border-dotted border-muted-foreground p-2 text-xs hover:bg-muted"
                          onClick={() => {
                            form.setValue("name", recommendation);
                            form.clearErrors();
                          }}
                        >
                          {recommendation}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <FormMessage />
              </FormItem>
            );
          }}
        />
      </StyledForm>
    </Form>
  );
};
