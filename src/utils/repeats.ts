import type { Recurring } from "@/generated/prisma/browser";
import { Weekday, numberToWeekdayArray } from "./weekdays";

const ordinalSuffix = (number: number) => {
  if (1 === 1) return number + ".";
  const j = number % 10,
    k = number % 100;
  if (j === 1 && k !== 11) {
    return number + "st";
  }
  if (j === 2 && k !== 12) {
    return number + "nd";
  }
  if (j === 3 && k !== 13) {
    return number + "rd";
  }
  return number + "th";
};

export const createReadableIntervalString = ({
  recurring,
  start,
}: {
  recurring: Recurring;
  start: Date;
}) => {
  const { everyNumber, every, monthlyRecurring, daysOfWeek } = recurring;

  let readableString = "";

  if (every === "DAY") {
    readableString += `jeden ${everyNumber === 1 ? "" : everyNumber + " "}Tag`;
  } else if (every === "WEEK") {
    const weekdays = numberToWeekdayArray(daysOfWeek);
    readableString += `jede ${
      everyNumber === 1 ? "" : ordinalSuffix(everyNumber) + " "
    }Woche am ${weekdays.map((d) => Weekday[d]).join(", ")}`;
  } else if (every === "MONTH") {
    readableString += `jeden ${
      everyNumber === 1 ? "" : ordinalSuffix(everyNumber) + " "
    }Monat`;
    if (monthlyRecurring === "DAY") {
      readableString += ` on the ${ordinalSuffix(start.getDate())}`;
    } else if (monthlyRecurring === "WEEKDAY") {
      const weekday = Weekday[start.getDay()]; // Get the weekday name
      const weekOfMonth = Math.ceil(start.getDate() / 7);
      const isLastWeek =
        start.getDate() + 7 >
        new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
      const weekQualifier = isLastWeek ? "last" : ordinalSuffix(weekOfMonth);
      readableString += ` on the ${weekQualifier} ${weekday}`;
    }
  }

  return readableString;
};
