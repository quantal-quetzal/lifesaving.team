import Link from "next/link";
import { useRouter } from "next/router";

export const Breadcrumbs = ({}: {}) => {
  const { pathname, query } = useRouter();

  const mapping = ({ crumb }: { crumb: string }) => {
    const all: Record<string, { label: string }> = {
      trainingSession: { label: "Einheiten" },
      trainingGroup: { label: "Trainingsgruppen" },
      "[trainingGroupId]": { label: "Gruppe" },
      athlete: { label: "Athleten" },
    };

    return all[crumb] ?? { label: crumb, url: "/404" };
  };

  const crumbs = pathname.split("/");

  return (
    <div className="flex flex-wrap text-xs gap-0.5">
      {crumbs
        .filter(
          (crumb, index, arr) => Boolean(crumb) && index !== arr.length - 1
        )
        .map((crumb, index, arr) => {
          const href = [...arr]
            .slice(0, index + 1)
            .map((crumb) =>
              crumb.startsWith("[") ? query[crumb.slice(1, -1)] : crumb
            )
            .join("/");

          return (
            <>
              <Link href={`/${href}`} className="text-blue-500">
                <span>{mapping({ crumb })?.label}</span>
              </Link>
              <span className="last-of-type:hidden">•</span>
            </>
          );
        })}
    </div>
  );
};
