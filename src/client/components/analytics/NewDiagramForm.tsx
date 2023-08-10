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
} from "../shadcn/Form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../shadcn/Select";

const ChartModels = ["DisciplineOverAge", "DisciplineOverTime"] as const;

const formSchema = z.object({
  model: z.enum(ChartModels),
});

export const NewDiagramForm = () => {
  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues: {
      model: "DisciplineOverTime",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {};

  return (
    <Form {...form}>
      <StyledForm onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="model"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Diagram Type</FormLabel>
              <FormControl>
                <Select
                  onValueChange={(v) =>
                    field.onChange(v as (typeof ChartModels)[number])
                  }
                  defaultValue={field.value}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Type</SelectLabel>
                      <SelectItem value={"DisciplineOverTime"}>
                        Discipline over Time
                      </SelectItem>
                      <SelectItem value={"DisciplineOverAge"}>
                        Discipline over Age
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </StyledForm>
    </Form>
  );
};
