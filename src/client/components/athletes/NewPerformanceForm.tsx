import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  disciplineSubtitleString,
  disciplineTitleString,
} from "../disciplines/DisciplineList";
import { DatePickerPopover } from "../general/DatePickerPopover";
import { HundredthInput } from "../general/HundredthInput";
import { StyledForm } from "../general/StyledForm";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../shadcn/Form";
import { Input } from "../shadcn/Input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../shadcn/Select";

const schema = z.object({
  dateTime: z.date(),
  disciplineId: z.number(),
  measuredValue: z.number().int().gt(0),
  location: z.string(),
  info: z.string(),
});

export const NewPerformanceForm = ({
  athleteId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  athleteId: number;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const form = useForm<z.infer<typeof schema>>({
    defaultValues: {
      dateTime: new Date(),
      measuredValue: 0,
      location: "",
      info: "",
    },
    resolver: zodResolver(schema),
  });

  const utils = api.useContext();
  const { data: disciplines } = api.discipline.all.useQuery();
  const { mutateAsync: createPerformance } =
    api.athlete.createPerformance.useMutation({
      onSettled: () => {
        utils.athlete.getById.invalidate({ id: athleteId });
        utils.analytics.invalidate();
        utils.performance.allForAthlete.invalidate({ athleteId });
      },
    });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      await createPerformance({ ...values, athleteId });

      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm
        id="NewPerformanceForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="dateTime"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <DatePickerPopover field={field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="disciplineId"
          render={({ field }) => {
            return (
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
                        {disciplines?.map((discipline) => {
                          return (
                            <SelectItem
                              key={`select_${discipline.id}`}
                              value={discipline.id + ""}
                            >
                              <div className="flex flex-col items-start">
                                {disciplineTitleString({ discipline })}
                                <span className="text-left text-muted-foreground text-xs">
                                  {disciplineSubtitleString({ discipline })}
                                </span>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="measuredValue"
          render={({ field }) => {
            console.log({ v: field.value });
            return (
              <FormItem>
                <FormLabel>Measured Value</FormLabel>
                <FormControl>
                  <div className="flex flex-row gap-2 items-center">
                    <HundredthInput className="w-[100px]" field={field} />{" "}
                    Minuten
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Location</FormLabel>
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
          name="info"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Additional Info</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            );
          }}
        />
      </StyledForm>
    </Form>
  );
};
