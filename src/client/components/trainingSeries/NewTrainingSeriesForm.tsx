"use client";

import { api } from "@/utils/api";
import { Weekday, getWeekday } from "@/utils/weekdays";
import { zodResolver } from "@hookform/resolvers/zod";
import { MonthlyRecurring, RecursEvery } from "@prisma/client";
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

const formSchema = z.object({
  name: z.string(),
  location: z.string().optional(),
  durationMinutes: z.number(),
  start: z.date(),
  end: z.date().optional(),
  everyNumber: z.number(),
  every: z.nativeEnum(RecursEvery),
  daysOfWeek: z.array(z.nativeEnum(Weekday)),
  monthlyRecurring: z.nativeEnum(MonthlyRecurring).optional(),
});

export const NewTrainingSeriesForm = ({
  trainingGroupId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  trainingGroupId: number;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const utils = api.useContext();
  const { mutateAsync: createTrainingSeries } =
    api.trainingSeries.create.useMutation({
      onSuccess: () => utils.trainingSeries.invalidate(),
    });

  const defaultStartValue = new Date();
  defaultStartValue.setHours(19, 0, 0, 0);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      location: undefined,
      durationMinutes: 45,
      start: defaultStartValue,
      end: undefined,
      everyNumber: 1,
      every: "WEEK",
      daysOfWeek: [getWeekday(defaultStartValue)],
      monthlyRecurring: undefined,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      await createTrainingSeries({ ...values, trainingGroupId });

      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm
        id="NewTrainingSeriesForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>Give the series a short name</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>
                Where is the training taking place?
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </StyledForm>
    </Form>
  );
};
