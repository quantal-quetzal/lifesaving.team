import { api } from "@/utils/api";
import { bigIntStringSchema } from "@/utils/queryParams";
import Link from "next/link";
import { useRouter } from "next/router";

const all: Record<string, { label: string }> = {
  trainingGroup: { label: "Trainingsgruppen" },
  athlete: { label: "Athleten" },
  squad: { label: "Kader" },
};

export const Breadcrumbs = ({}: {}) => {
  const { pathname, query } = useRouter();

  const { data: allTrainingGroups } =
    api.trainingGroup.allTrainingGroups.useQuery(undefined, {
      staleTime: 30 * 60 * 1000, // 30 minutes,
    });

  const mapping = ({ crumb }: { crumb: string }) => {
    if (crumb === "[trainingGroupId]") {
      console.log({ crumb });
      console.log({ id: Number(query[crumb]) });

      return {
        label: allTrainingGroups?.find(
          (group) =>
            group.id === bigIntStringSchema.parse(query["trainingGroupId"]),
        )?.name,
      };
    }

    return all[crumb];
  };

  const crumbs = pathname.split("/");

  return (
    <div className="flex flex-wrap text-xs gap-0.5">
      {crumbs
        .filter(
          (crumb, index, arr) => Boolean(crumb) && index !== arr.length - 1,
        )
        .map((crumb, index, arr) => {
          const href = [...arr]
            .slice(0, index + 1)
            .map((crumb) =>
              crumb.startsWith("[") ? query[crumb.slice(1, -1)] : crumb,
            )
            .join("/");

          const label = mapping({ crumb })?.label;
          if (!label) return null;
          return (
            <>
              <Link href={`/${href}`} className="text-blue-500">
                {<span>{label}</span>}
              </Link>
              <span className="last-of-type:hidden">•</span>
            </>
          );
        })}
    </div>
  );
};
