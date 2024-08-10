import { api } from "@/utils/api";
import { differenceInCalendarDays, format } from "date-fns";
import { FC, useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const riverNightColor = [
  "#b30000",
  "#7c1158",
  "#4421af",
  "#1a53ff",
  "#0d88e6",
  "#00b7c7",
  "#5ad45a",
  "#8be04e",
  "#ebdc78",
];

function getAgeInDays(dateOfBirth: Date, date: Date): number {
  // Extract the year from the dateOfBirth
  const yearOfBirth = dateOfBirth.getFullYear();
  // Construct a new date representing the 1st of January of the birth year
  const birthDateAdjusted = new Date(yearOfBirth, 0, 1);
  // Calculate the difference in days between the two dates
  const ageInDays = differenceInCalendarDays(date, birthDateAdjusted);
  // Return the absolute value of ageInDays
  return Math.abs(ageInDays);
}

const hundredthsOfASecondFormatter = (value: number) => {
  return format(new Date(value * 10), "mm:ss:SS");
};

export const DisciplineOverTime: FC<{
  athleteIds: string[];
  disciplineId: string;
}> = ({ athleteIds, disciplineId }) => {
  const { data } = api.analytics.performances.useQuery({
    athleteIds,
    disciplineId,
  });

  const chartData = useMemo(() => {
    if (!data) return null;
    const performanceDatesSet = new Set<number>();
    data.performances.forEach((p) =>
      performanceDatesSet.add(p.dateTime.getTime()),
    );

    const performanceDatesArray = Array.from(performanceDatesSet);
    performanceDatesArray.sort((a, b) => a - b);

    return performanceDatesArray.map((date) => {
      const result: Record<string, string | number | undefined> = {
        dateTime: date,
      };
      data.athletes.forEach((a) => {
        const performance = data.performances.find(
          (p) => p.athleteId === a.id && p.dateTime.getTime() === date,
        );
        result[a.id.toString()] = performance?.measuredValue;
      });
      return result;
    });
  }, [data]);

  const yAxisFormatter =
    data?.discipline.measuredUnit === "HUNDREDTH_OF_A_SECOND"
      ? hundredthsOfASecondFormatter
      : undefined;

  const xAxisFormatter = (dateTime: number) => {
    const date = new Date(dateTime);
    if (!isNaN(date.getTime())) return format(date, "dd.MM.yyyy");
    else return dateTime + "";
  };

  if (!data || !chartData) return null;

  return (
    <ResponsiveContainer width="100%" aspect={1.5}>
      <LineChart data={chartData} margin={{ left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          tickFormatter={xAxisFormatter}
          dataKey="dateTime"
          scale={"time"}
          fontSize={11}
          // domain={[
          //   new Date("2022-01-01").getTime(),
          //   new Date("2023-12-31").getTime(),
          // ]}
        />
        <YAxis tickFormatter={yAxisFormatter} fontSize={11} />
        <Tooltip formatter={yAxisFormatter} labelFormatter={xAxisFormatter} />
        <Legend />
        {data.athletes.map((athlete, index) => (
          <Line
            key={`line_${athlete.id}`}
            type="monotone"
            dataKey={`${athlete.id}`}
            stroke={riverNightColor[index % riverNightColor.length]}
            activeDot={{ r: 8 }}
            name={athlete.name}
            connectNulls={true}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
};
