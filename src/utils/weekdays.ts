enum Weekday {
  Monday = 1,
  Tuesday = 2,
  Wednesday = 4,
  Thursday = 8,
  Friday = 16,
  Saturday = 32,
  Sunday = 64,
}

const weekdayArrayToNumber = (weekdays: Weekday[]): number => {
  return weekdays.reduce((result, weekday) => result | weekday, 0);
};

const numberToWeekdayArray = (number: number): Weekday[] => {
  return Object.values(Weekday).filter(
    (value) => typeof value === "number" && (value & number) === value
  ) as Weekday[];
};

const isWeekdayContained = (number: number, weekday: Weekday): boolean => {
  return (number & weekday) === weekday;
};

const getWeekday = (date: Date): Weekday => {
  const dayOfWeek = date.getDay();

  // Note: getDay() returns 0 for Sunday, 1 for Monday, 2 for Tuesday, ..., 6 for Saturday
  switch (dayOfWeek) {
    case 0:
      return Weekday.Sunday;
    case 1:
      return Weekday.Monday;
    case 2:
      return Weekday.Tuesday;
    case 3:
      return Weekday.Wednesday;
    case 4:
      return Weekday.Thursday;
    case 5:
      return Weekday.Friday;
    case 6:
      return Weekday.Saturday;
    default:
      throw new Error("Invalid day of the week");
  }
};

export {
  Weekday,
  getWeekday,
  isWeekdayContained,
  numberToWeekdayArray,
  weekdayArrayToNumber,
};
