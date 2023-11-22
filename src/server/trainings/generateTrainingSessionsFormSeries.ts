import {
  Recurring,
  RecursEvery,
  TrainingSeries,
  TrainingSession,
} from "@prisma/client";

const advanceDate = (
  date: Date,
  recurring: Pick<Recurring, "every" | "everyNumber">
): Date => {
  const nextDate = new Date(date);
  const hours = nextDate.getHours();

  if (recurring.every === RecursEvery.DAY) {
    nextDate.setDate(nextDate.getDate() + recurring.everyNumber);
  } else if (recurring.every === RecursEvery.WEEK) {
    nextDate.setDate(nextDate.getDate() + 7 * recurring.everyNumber);
  } else if (recurring.every === RecursEvery.MONTH) {
    nextDate.setMonth(nextDate.getMonth() + recurring.everyNumber);
  }

  if (nextDate.getHours() !== hours) {
    // Adjust for DST
    nextDate.setHours(hours);
  }

  return nextDate;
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
      id: -eventCount - 1,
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
