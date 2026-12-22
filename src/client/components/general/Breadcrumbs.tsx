import { api } from "@/utils/api";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

const all: Record<string, { label: string }> = {
  trainingGroup: { label: "Trainingsgruppen" },
  athlete: { label: "Athleten" },
  squad: { label: "Kader" },
};

export const Breadcrumbs = ({}: {}) => {
  const { pathname, query } = useRouter();
  const { data: session } = useSession();
  const organizationId = session?.user.membership?.organizationId ?? "";

  const { data: allTrainingGroups } =
    api.trainingGroup.allTrainingGroups.useQuery({ organizationId }, {
      enabled: !!organizationId,
      staleTime: 30 * 60 * 1000, // 30 minutes,
    });

  const mapping = ({ crumb }: { crumb: string }) => {
    if (crumb === "[trainingGroupId]") {
      return {
        label: allTrainingGroups?.find(
          (group) => group.id === query["trainingGroupId"],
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
