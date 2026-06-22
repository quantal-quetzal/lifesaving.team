import type {
  Recurring,
  TrainingSeries,
  TrainingSession,
} from "@/generated/prisma/browser";
import { RecursEvery } from "@/generated/prisma/enums";
import { addDays, addMonths, addWeeks } from "date-fns";
import * as tz from "date-fns-tz";

const advanceDate = (
  date: Date,
  recurring: Pick<Recurring, "every" | "everyNumber">,
): Date => {
  const timeZone = "Europe/Berlin";
  let zonedDate = tz.toZonedTime(date, timeZone);

  if (recurring.every === RecursEvery.DAY) {
    zonedDate = addDays(zonedDate, recurring.everyNumber);
  } else if (recurring.every === RecursEvery.WEEK) {
    zonedDate = addWeeks(zonedDate, recurring.everyNumber);
  } else if (recurring.every === RecursEvery.MONTH) {
    zonedDate = addMonths(zonedDate, recurring.everyNumber);
  }

  // Convert back to UTC (if needed)
  return tz.fromZonedTime(zonedDate, timeZone);
};

export type TrainingSessionReturnType = TrainingSession & {
  attendance: [];
  plan: null;
};

export const generateTrainingSessionsFormSeries = ({
  series,
  maxEvents = 100,
}: {
  series: TrainingSeries & {
    recurring: Pick<Recurring, "every" | "everyNumber">;
  };
  maxEvents?: number;
}) => {
  const sessions: TrainingSessionReturnType[] = [];

  if (!series.recurring) {
    return sessions;
  }

  let currentDate = new Date(series.start);
  const today = new Date();
  today.setDate(today.getDate() - 7);
  while (currentDate < today) {
    currentDate = advanceDate(currentDate, series.recurring);
  }

  let eventCount = 0;

  // Adjust the current date to the next valid occurrence
  while (currentDate < new Date(series.start)) {
    currentDate = advanceDate(currentDate, series.recurring);
  }

  while (true) {
    // Stop if the current date exceeds the series end date
    if (series.end && currentDate > series.end) {
      break;
    }

    // Stop if we have reached the maximum events to avoid infinite loop
    if (eventCount >= maxEvents) {
      break;
    }

    sessions.push({
      id: -eventCount - 1 + "",
      trainingSeriesId: series.id,
      name: series.name,
      location: series.location,
      start: new Date(currentDate),
      originalStart: new Date(currentDate),
      durationMinutes: series.durationMinutes,
      attendance: [],
      trainingGroupId: series.trainingGroupId,
      planId: null,
      plan: null,
    });

    // Increment event count
    eventCount++;

    // Move to the next date
    currentDate = advanceDate(currentDate, series.recurring);
  }

  return sessions;
};
