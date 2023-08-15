import { cn } from "@/client/utils/cn";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "../shadcn/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../shadcn/Popover";
import { Calendar } from "../shadcn/calendar";

export const DatePickerPopover = ({
  disabled,
  field,
}: {
  disabled?: boolean;
  field: { value?: Date; onChange: (e: Date) => void };
}) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          disabled={disabled}
          type="button"
          variant={"outline"}
          className={cn(
            "flex w-[180px] pl-3 text-left font-normal",
            !field.value && "text-muted-foreground"
          )}
        >
          {field.value ? (
            format(field.value, "dd.MM.yyyy")
          ) : (
            <span>Wähle ein Datum</span>
          )}
          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={field.value}
          onSelect={(e) => {
            if (e) field.onChange(e);
          }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};
