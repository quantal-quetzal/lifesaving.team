import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pen, Printer } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remark2rehype from "remark-rehype";
import { unified } from "unified";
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

const planCss = `
.plan_markdown {
  font-family: "Arial", sans-serif;
  line-height: 1.6;
  color: #333;
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
.plan_markdown h1,
.plan_markdown h2,
.plan_markdown h3,
.plan_markdown h4,
.plan_markdown h5,
.plan_markdown h6 {
  margin: 10px 0;
}

.plan_markdown h1 {
  font-size: 2em;
}

.plan_markdown h2 {
  font-size: 1.5em;
  border-bottom: 2px solid #eaecef;
  padding-bottom: 0.3em;
}

.plan_markdown h3 {
  font-size: 1.3em;
}

.plan_markdown h4 {
  font-size: 1.1em;
}

.plan_markdown p {
  margin: 10px 0;
}

.plan_markdown ul,
.plan_markdown ol {
  padding-left: 20px;
  margin: 10px 0;
}

.plan_markdown li {
  margin: 5px 0;
}

.plan_markdown blockquote {
  margin: 10px 0;
  padding: 10px 20px;
  background-color: #f9f9f9;
  border-left: 4px solid #ccc;
}

.plan_markdown code {
  font-family: "Courier New", monospace;
  background-color: #f9f9f9;
  padding: 2px 5px;
  border-radius: 3px;
}

.plan_markdown pre {
  display: block;
  padding: 10px;
  margin: 10px 0;
  line-height: 1.6;
  background-color: #f9f9f9;
  border-radius: 3px;
  overflow: auto;
}

.plan_markdown table {
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0;
}

.plan_markdown th,
.plan_markdown td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

.plan_markdown th {
  background-color: #f9f9f9;
  color: #333;
}

.plan_markdown tr:nth-child(even) {
  background-color: #f9f9f9;
}
`;

const formSchema = z.object({
  plan: z.string().optional(),
});

export const TrainingSessionPlanForm = ({ id }: { id: number | null }) => {
  const { mutateAsync: enhance } = api.plan.enhance.useMutation();
  const { mutateAsync: trainingSessionUpdate } =
    api.trainingSession.update.useMutation();

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues: { plan: "" },
    resolver: zodResolver(formSchema),
  });
  const { data: trainingSessionDetails } = api.trainingSession.getById.useQuery(
    { id: id! },
    {
      enabled: !!id,
      onSuccess: (data) => {
        form.setValue("plan", data?.plan?.plan ?? "");
      },
      staleTime: Infinity,
    }
  );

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
        <div className="flex flex-row gap-2">
          <IconButton
            icon={Printer}
            variant={"outline"}
            type="button"
            loading={isEnhancing}
            disabled={isSubmitting || isEnhancing}
            title="Druckversion"
            onClick={async (e) => {
              try {
                setIsEnhancing(true);
                const plan = form.getValues("plan");
                if (trainingSessionDetails) {
                  const { planMarkdown } = await enhance({
                    start: trainingSessionDetails.start.toISOString(),
                    plan,
                  });
                  setIsEnhancing(false);

                  // Convert Markdown to HTML
                  const html = unified()
                    .use(remarkParse)
                    .use(remarkGfm)
                    .use(remark2rehype, { allowDangerousHtml: true })
                    .use(rehypeRaw)
                    .use(rehypeStringify)
                    .processSync(planMarkdown)
                    .toString();

                  // Open new window with HTML content
                  const printWindow = window.open("", "_blank");
                  if (printWindow) {
                    printWindow.document.open();
                    printWindow.document.write(
                      `<html><head><title>Print Plan</title><style>${planCss}</style></head><body><div class="plan_markdown">${html}</div></body></html>`
                    );
                    printWindow.document.close();

                    // Trigger browser print dialog
                    printWindow.print();
                  } else {
                    console.log("Could open print preview window.");
                  }
                }

                e.preventDefault();
                e.stopPropagation();
              } finally {
                setIsEnhancing(false);
              }
            }}
          >
            Druckversion
          </IconButton>
          <IconButton
            icon={Pen}
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting || isEnhancing || !form.formState.isDirty}
            title="Submit"
          >
            Update Plan
          </IconButton>
        </div>
      </StyledForm>
    </Form>
  );
};
