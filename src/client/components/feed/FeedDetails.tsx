import { api } from "@/utils/api";
import Link from "next/link";
import { useEffect } from "react";

export const FeedDetails = ({ itemId }: { itemId: bigint | null }) => {
  const { data: competition } =
    api.competition.competitionFeedItemById.useQuery(
      { id: itemId! },
      { enabled: !!itemId, staleTime: Infinity },
    );

  useEffect(() => {
    document.querySelectorAll("#readability-page-1 div").forEach((div) => {
      if (div instanceof HTMLElement && !div.innerHTML.trim()) {
        div.style.display = "none";
      }
    });
  }, []);

  return (
    <>
      {!!competition?.link && (
        <Link className="text-blue-500" href={competition.link}>
          Link zum Artikel auf Rettungssport.com
        </Link>
      )}
      <div dangerouslySetInnerHTML={{ __html: competition?.content ?? "" }} />
    </>
  );
};
