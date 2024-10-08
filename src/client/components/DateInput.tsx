"use client";

import { format } from "date-fns";
import { RefAttributes, useEffect, useState } from "react";
import { Input } from "./ui/Input";

export const DateInput = ({
  value,
  onChange,
  ...attributes
}: {
  value?: Date;
  onChange: (date: Date | undefined) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> &
  RefAttributes<HTMLInputElement>) => {
  const [textValue, setTextValue] = useState("");
  useEffect(() => {
    setTextValue(value ? format(new Date(value), "dd.MM.yyyy") : "");
  }, [value]);

  return (
    <Input
      {...attributes}
      value={textValue}
      onChange={(e) => setTextValue(e.currentTarget.value)}
      onBlur={() => {
        const parsedDate = parseDateInput(textValue);
        onChange(
          parsedDate
            ? new Date(parsedDate.toISOString().split("T")[0]!)
            : undefined,
        );
      }}
      type="text"
      inputMode="numeric"
      placeholder="TT.MM.JJJJ"
    />
  );
};

const parseDateInput = (dateOfBirth: string) => {
  let parsedDate: Date | undefined;

  if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(dateOfBirth)) {
    const parts = dateOfBirth.split(".");

    if (parts.length < 3) {
      return null;
    }
    const [day, month, year] = parts;
    parsedDate = new Date(
      Date.UTC(parseInt(year!), parseInt(month!) - 1, parseInt(day!)),
    );
  } else if (/^\d{1,2}\.\d{1,2}\.\d{2}$/.test(dateOfBirth)) {
    const parts = dateOfBirth.split(".");
    if (parts.length < 3) {
      return null;
    }
    const [day, month, year] = parts;

    let extrapolatedYear = parseInt(year!);
    extrapolatedYear =
      extrapolatedYear > 50
        ? 1900 + extrapolatedYear!
        : 2000 + extrapolatedYear!;

    parsedDate = new Date(
      Date.UTC(extrapolatedYear, parseInt(month!) - 1, parseInt(day!)),
    );
  } else if (/^\d{8}$/.test(dateOfBirth)) {
    parsedDate = new Date(
      Date.UTC(
        parseInt(dateOfBirth.substring(4, 8), 10),
        parseInt(dateOfBirth.substring(2, 4), 10) - 1,
        parseInt(dateOfBirth.substring(0, 2), 10),
      ),
    );
  } else if (/^\d{6}$/.test(dateOfBirth)) {
    let year = parseInt(dateOfBirth.substring(4, 6), 10);
    year = year > 50 ? 1900 + year : 2000 + year;

    parsedDate = new Date(
      Date.UTC(
        year,
        parseInt(dateOfBirth.substring(2, 4), 10) - 1,
        parseInt(dateOfBirth.substring(0, 2), 10),
      ),
    );
  }

  return parsedDate;
};
