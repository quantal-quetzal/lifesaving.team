import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { BrainCircuit, Pen } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { z } from "zod";
import InlineAutoSuggest from "../general/InlineAutoSuggest";
import { StyledForm } from "../general/StyledForm";
import { IconButton } from "../shadcn/Button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../shadcn/Form";
import { Input, numberFieldProps } from "../shadcn/Input";

const formSchema = z.object({
  plan: z.string().optional(),
  planMarkdown: z.string().optional(),
  totalDistanceMeters: z.number().int().optional(),
});

export const TrainingSessionPlanForm = ({ id }: { id: number | null }) => {
  const { data: trainingSessionDetails } = api.trainingSession.getById.useQuery(
    { id: id! },
    { enabled: !!id }
  );

  const { mutateAsync: enhance } = api.plan.enhance.useMutation();
  const { mutateAsync: trainingSessionUpdate } =
    api.trainingSession.update.useMutation();

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues: trainingSessionDetails?.plan
      ? {
          plan: trainingSessionDetails.plan.plan ?? undefined,
          planMarkdown: trainingSessionDetails.plan.planMarkdown ?? undefined,
          totalDistanceMeters:
            trainingSessionDetails.plan.totalDistanceMeters ?? undefined,
        }
      : undefined,
    values: trainingSessionDetails?.plan
      ? {
          plan: trainingSessionDetails.plan.plan ?? undefined,
          planMarkdown: trainingSessionDetails.plan.planMarkdown ?? undefined,
          totalDistanceMeters:
            trainingSessionDetails.plan.totalDistanceMeters ?? undefined,
        }
      : undefined,
    resolver: zodResolver(formSchema),
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);

    try {
      if (id) {
        await trainingSessionUpdate({
          id,
          plan: {
            plan: values.plan,
            planMarkdown: values.planMarkdown,
            totalDistanceMeters: values.totalDistanceMeters,
          },
        });
      }
    } catch (error) {
      // Handle the error (show an error message, etc.)
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <StyledForm
        id="TrainingSessionPlanForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="plan"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Plan</FormLabel>
              <FormControl>
                <InlineAutoSuggest
                  input={field.value}
                  onInputChange={(val) =>
                    form.setValue("plan", val, { shouldDirty: true })
                  }
                  disabled={isSubmitting || isEnhancing}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <IconButton
          icon={BrainCircuit}
          type="button"
          loading={isEnhancing}
          disabled={isSubmitting || isEnhancing}
          title="Enhance with AI"
          onClick={async (e) => {
            try {
              setIsEnhancing(true);
              if (trainingSessionDetails) {
                const aiData = await enhance({
                  start: trainingSessionDetails.start.toISOString(),
                  plan: form.getValues("plan"),
                });
                form.setValue("planMarkdown", aiData.planMarkdown, {
                  shouldDirty: true,
                });
                form.setValue(
                  "totalDistanceMeters",
                  aiData.totalDistanceMeters,
                  { shouldDirty: true }
                );
              }

              e.preventDefault();
              e.stopPropagation();
            } finally {
              setIsEnhancing(false);
            }
          }}
        >
          Enhance
        </IconButton>
        {!!form.getValues("planMarkdown") && (
          <FormField
            control={form.control}
            name="planMarkdown"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Plan Printlayout</FormLabel>
                <FormControl>
                  <div className="plan_markdown">
                    <ReactMarkdown
                      children={field.value ?? ""}
                      rehypePlugins={[rehypeRaw]}
                      remarkPlugins={[remarkGfm]}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="totalDistanceMeters"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Total Distance (meters)</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps(field)}
                  disabled={isSubmitting || isEnhancing}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <IconButton
          icon={Pen}
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting || isEnhancing || !form.formState.isDirty}
          title="Submit"
        >
          Update Plan
        </IconButton>
      </StyledForm>
    </Form>
  );
};
