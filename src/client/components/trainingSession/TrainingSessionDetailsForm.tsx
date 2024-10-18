import { cn } from "@/client/utils/cn";
import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, Pen } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { Button, IconButton } from "../ui/Button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/Form";
import { Input, numberFieldProps } from "../ui/Input";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/Popover";
import { Calendar } from "../ui/calendar";

const formSchema = z.object({
  name: z.string().optional(),
  location: z.string().optional(),
  start: z.date(),
  durationMinutes: z.number().int(),
});

export const TrainingSessionDetailsForm = ({
  id,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  id: string;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const { data: trainingSessionDetails } = api.trainingSession.getById.useQuery(
    { id: id! },
    { enabled: !!id },
  );

  const utils = api.useContext();
  const { mutateAsync: trainingSessionUpdate } =
    api.trainingSession.update.useMutation({
      onSettled: () => utils.trainingSession.getById.invalidate({ id }),
    });

  const today = new Date();
  today.setHours(19, 0, 0, 0);

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues: trainingSessionDetails
      ? {
          ...trainingSessionDetails,
          name: trainingSessionDetails.name ?? undefined,
          location: trainingSessionDetails.location ?? undefined,
        }
      : undefined,
    resolver: zodResolver(formSchema),
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    if (beforeSubmit) beforeSubmit();

    try {
      if (id) {
        await trainingSessionUpdate({
          id,
          name: values.name,
          start: values.start,
          durationMinutes: values.durationMinutes,
          location: values.location,
        });
      }
      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } catch (error) {
      // Handle the error (show an error message, etc.)
    } finally {
      setIsSubmitting(false);
      if (afterSubmit) afterSubmit();
    }
  };
  return (
    <Form {...form}>
      <StyledForm
        id="TrainingSessionDetailsForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} disabled={isSubmitting} />
              </FormControl>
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
                <Input {...field} disabled={isSubmitting} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="start"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Start</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-[240px] pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground",
                      )}
                    >
                      {field.value ? (
                        format(field.value, "dd.MM.yyyy")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    disabled={() => isSubmitting}
                    mode="single"
                    selected={field.value}
                    onSelect={(e) => {
                      if (e) {
                        const newDate = new Date(e);
                        newDate.setHours(
                          field.value.getHours(),
                          field.value.getMinutes(),
                          field.value.getSeconds(),
                          field.value.getMilliseconds(),
                        );
                        field.onChange(newDate);
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="durationMinutes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Duration (minutes)</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps({ field })}
                  disabled={isSubmitting}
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
          disabled={isSubmitting || !form.formState.isDirty}
          title="Submit"
        >
          Update Session
        </IconButton>
      </StyledForm>
    </Form>
  );
};
