import { useMask } from "@react-input/mask";
import { format, parse } from "date-fns";
import { ChangeEvent, useEffect, useState } from "react";
import { Input } from "../shadcn/Input";

const mask = "00:00,00";

export const HundredthInput = ({
  className,
  field,
}: {
  className: string;
  field: {
    value: number;
    onChange: (value: number) => void;
  };
}) => {
  const [displayValue, setDisplayValue] = useState("");

  // Convert hundredths of a second to "mm:ss,SS" format
  useEffect(() => {
    if (typeof field.value === "undefined" || field.value === null) return;
    const valueDate = new Date(field.value * 10);
    setDisplayValue(format(valueDate, "mm:ss,SS"));
  }, [field.value]);

  // Parse "mm:ss,SS" format to hundredths of a second
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const timeString = e.target.value;

    console.log({ timeString });

    try {
      const parsedDate = parse(timeString, "mm:ss,SS", new Date());
      const hundredths =
        parsedDate.getMinutes() * 60 * 100 +
        parsedDate.getSeconds() * 100 +
        Math.floor(parsedDate.getMilliseconds() / 10);
      field.onChange(hundredths);

      setDisplayValue(timeString);
    } catch (err) {
      console.error(err);
    }
  };

  const inputRef = useMask({
    mask,
    replacement: { 0: /\d/ },
    showMask: true,
    separate: true,
  });

  return (
    <Input
      className={className}
      ref={inputRef}
      value={displayValue}
      onChange={handleInputChange}
    />
  );
};
