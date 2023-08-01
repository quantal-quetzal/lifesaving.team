import {
  Recurring,
  RecursEvery,
  TrainingSeries,
  TrainingSession,
} from "@prisma/client";

export type TrainingSessionReturnType = TrainingSession & {
  attendance: [];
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
  let eventCount = 0;

  while (true) {
    // Stop if the current date exceeds the series end date
    if (series.end && currentDate > series.end) {
      break;
    }

    // Stop if we have reached the maximum events to avoid infinite loop
    if (eventCount >= maxEvents) {
      break;
    }

    const end = new Date(currentDate);
    end.setMinutes(end.getMinutes() + series.durationMinutes);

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
    });

    // Increment event count
    eventCount++;

    // Move to the next date
    if (series.recurring.every === RecursEvery.DAY) {
      currentDate.setDate(currentDate.getDate() + series.recurring.everyNumber);
    } else if (series.recurring.every === RecursEvery.WEEK) {
      currentDate.setDate(
        currentDate.getDate() + 7 * series.recurring.everyNumber
      );
    } else if (series.recurring.every === RecursEvery.MONTH) {
      currentDate.setMonth(
        currentDate.getMonth() + series.recurring.everyNumber
      );
    }
  }

  return sessions;
};
