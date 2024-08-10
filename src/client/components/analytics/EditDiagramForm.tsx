import { ChartModels, chartConfigSchema } from "@/utils/analytics";
import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { disciplineTitleString } from "../disciplines/DisciplineList";
import { StyledForm } from "../general/StyledForm";
import { FancyMultiSelect } from "../ui/FancyMultiSelect";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/Form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/Select";

const formSchema = z.object({
  model: z.enum(ChartModels),
  config: chartConfigSchema,
});

export const EditDiagramForm = ({ chartId }: { chartId: string }) => {
  const utils = api.useContext();
  const { mutateAsync: updateChart } = api.analytics.updateChart.useMutation({
    onSettled: () => utils.analytics.charts.invalidate(),
  });
  const { data: allDisciplines } = api.discipline.all.useQuery();
  const { data: athletes } = api.athlete.allAthletes.useQuery({
    includeArchived: true,
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });
  const {} = api.analytics.chartById.useQuery(
    { id: chartId },
    {
      onSuccess: (chart) => {
        form.setValue("model", chart.model as (typeof ChartModels)[number]);
        form.setValue("config", chart.config);
      },
    },
  );

  const selectedModel = form.watch("model");

  useEffect(() => {
    if (selectedModel) form.setValue("config.model", selectedModel);
  }, [selectedModel]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    await updateChart({
      id: chartId,
      ...values,
    });
  };

  return (
    <Form {...form}>
      <StyledForm id="EditDiagramForm" onSubmit={form.handleSubmit(onSubmit)}>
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
                  value={field.value}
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
        {(selectedModel === "DisciplineOverAge" ||
          selectedModel === "DisciplineOverTime") && (
          <>
            <FormField
              control={form.control}
              name="config.disciplineId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Discipline</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value + ""}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Discipline</SelectLabel>
                          {allDisciplines?.map((discipline) => {
                            return (
                              <SelectItem
                                key={`discipline_select_${discipline.id}`}
                                value={discipline.id + ""}
                              >
                                {disciplineTitleString({ discipline })}
                              </SelectItem>
                            );
                          })}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="config.athleteIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Athletes</FormLabel>
                  <FormControl>
                    <FancyMultiSelect
                      items={
                        athletes?.map((a) => ({
                          value: a.id,
                          label: a.name,
                        })) ?? []
                      }
                      selected={
                        athletes
                          ?.filter((a) =>
                            field.value?.includes(a.id.toString()),
                          )
                          .map((a) => ({
                            value: a.id,
                            label: a.name,
                          })) ?? []
                      }
                      setSelected={(values) =>
                        field.onChange(values.map((v) => v.value.toString()))
                      }
                      placeholder="Select the athletes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}
      </StyledForm>
    </Form>
  );
};
