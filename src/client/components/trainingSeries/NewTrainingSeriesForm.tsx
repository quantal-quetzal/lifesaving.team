"use client";

import { api } from "@/utils/api";
import { Weekday, getWeekday } from "@/utils/weekdays";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DatePickerPopover } from "../general/DatePickerPopover";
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
import { Input, numberFieldProps } from "../ui/Input";
import { RadioGroup, RadioGroupItem } from "../ui/RadioGroup";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/Select";

const formSchema = z.object({
  name: z.string(),
  location: z.string().optional(),
  durationMinutes: z.number(),
  startDate: z.date(),
  startTime: z.string().refine(
    (value) => {
      const regex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
      return regex.test(value);
    },
    { message: "Bitte eine gültige Zeit eingeben." },
  ),
  repeat: z.enum(["daily", "weekly", "everyTwoWeeks", "monthly"]),
  ends: z.enum(["never", "lastSessionAt"]),
  lastSessionAt: z.date(),
});

export const NewTrainingSeriesForm = ({
  trainingGroupId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  trainingGroupId: bigint;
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
  defaultStartValue.setHours(12, 0, 0, 0);

  const defaultLastSessionAt = new Date();
  defaultLastSessionAt.setDate(defaultLastSessionAt.getDate() + 7);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      location: undefined,
      durationMinutes: 45,
      startDate: defaultStartValue,
      startTime: "18:00",
      repeat: "weekly",
      ends: "never",
      lastSessionAt: defaultLastSessionAt,
    },
  });

  type RecursMonthlyResult = {
    weekday: Weekday;
    recursOn: "first" | "second" | "third" | "fourth" | "last";
  };

  const recursMonthly = (inputDate: Date): RecursMonthlyResult => {
    // Convert JavaScript's getDay() to the corresponding Weekday enum value
    const weekday = getWeekday(inputDate);

    const year = inputDate.getFullYear();
    const month = inputDate.getMonth();
    const weekdayOccurrence = Array.from({ length: 31 })
      .map((_, day) => new Date(year, month, day + 1))
      .filter(
        (date) => date.getMonth() === month && getWeekday(date) === weekday,
      ).length;

    const date = inputDate.getDate();
    let recursOn: RecursMonthlyResult["recursOn"];
    if (date <= 7) recursOn = "first";
    else if (date <= 14) recursOn = "second";
    else if (date <= 21) recursOn = "third";
    else if (date <= 28) recursOn = "fourth";
    else recursOn = "last";

    if (recursOn === "last" && weekdayOccurrence === 4) recursOn = "fourth";

    return { weekday, recursOn };
  };

  function toGermanString(result: RecursMonthlyResult): string {
    const germanWeekdays: { [key in Weekday]: string } = {
      [Weekday.Monday]: "Montag",
      [Weekday.Tuesday]: "Dienstag",
      [Weekday.Wednesday]: "Mittwoch",
      [Weekday.Thursday]: "Donnerstag",
      [Weekday.Friday]: "Freitag",
      [Weekday.Saturday]: "Samstag",
      [Weekday.Sunday]: "Sonntag",
    };

    const germanOccurrences: {
      [key in RecursMonthlyResult["recursOn"]]: string;
    } = {
      first: "ersten",
      second: "zweiten",
      third: "dritten",
      fourth: "vierten",
      last: "letzten",
    };

    const weekday = germanWeekdays[result.weekday];
    const occurrence = germanOccurrences[result.recursOn];

    return `Monatlich am ${occurrence} ${weekday}`;
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      const [hours, minutes] = values.startTime.split(":").map(Number);
      if (hours === undefined || minutes === undefined) {
        console.log(`Not submitting, invalid time: ${values.startTime}`);
        return;
      }
      const start = new Date(values.startDate.getTime());
      start.setHours(hours, minutes);

      await createTrainingSeries({
        trainingGroupId,
        name: values.name,
        start,
        location: values.location,
        durationMinutes: values.durationMinutes,
        daysOfWeek: [getWeekday(start)],
        everyNumber: values.repeat === "everyTwoWeeks" ? 2 : 1,
        every:
          values.repeat === "daily"
            ? "DAY"
            : values.repeat === "weekly"
              ? "WEEK"
              : values.repeat === "everyTwoWeeks"
                ? "WEEK"
                : "MONTH",
        monthlyRecurring: values.repeat === "monthly" ? "WEEKDAY" : undefined,
        end: values.ends === "lastSessionAt" ? values.lastSessionAt : undefined,
      });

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
              <FormDescription>
                Gib der Serie einen kurzen Namen
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ort</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>Wo findet das Training statt?</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="durationMinutes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dauer in Minuten</FormLabel>
              <FormControl>
                <Input {...field} {...numberFieldProps({ field })} />
              </FormControl>
              <FormDescription>Wie lange dauert eine Einheit?</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex flex-row gap-2">
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => {
              return (
                <FormItem>
                  <FormLabel>Erster Termin am</FormLabel>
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
            name="startTime"
            render={({ field }) => {
              return (
                <FormItem>
                  <FormLabel>um</FormLabel>
                  <FormControl>
                    <Input {...field} type="time" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
        </div>
        <FormField
          control={form.control}
          name="repeat"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Wiederholen</FormLabel>
                <Select
                  onValueChange={(v) => field.onChange(v as any)}
                  defaultValue={field.value}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="daily">Täglich</SelectItem>
                      <SelectItem value="weekly">Wöchentlich</SelectItem>
                      <SelectItem value="everyTwoWeeks">
                        Jede zweite Woche
                      </SelectItem>
                      <SelectItem value="monthly">
                        {toGermanString(recursMonthly(form.watch("startDate")))}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            );
          }}
        />
        <FormField
          control={form.control}
          name="ends"
          render={({ field }) => {
            return (
              <FormItem>
                <FormLabel>Ende</FormLabel>
                <RadioGroup
                  onValueChange={(v) => field.onChange(v as any)}
                  defaultValue={field.value}
                  className="flex flex-col gap-2"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0 border border-input p-2 rounded">
                    <FormControl>
                      <RadioGroupItem value="never" />
                    </FormControl>
                    <FormLabel className="font-normal">Nie</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0 border border-input p-2 rounded">
                    <FormControl>
                      <RadioGroupItem value="lastSessionAt" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Letzter Termin am
                    </FormLabel>
                    <FormField
                      control={form.control}
                      name="lastSessionAt"
                      render={({ field }) => {
                        return (
                          <DatePickerPopover
                            disabled={form.watch("ends") !== "lastSessionAt"}
                            field={field}
                          />
                        );
                      }}
                    />
                  </FormItem>
                </RadioGroup>
              </FormItem>
            );
          }}
        />
      </StyledForm>
    </Form>
  );
};
