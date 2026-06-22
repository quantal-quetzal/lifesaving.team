import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { SquadAthletesList } from "@/client/components/squads/SquadAthletesList";
import { NiceSquadMembersDialog } from "@/client/components/squads/SquadMembersDialog";
import { NicePrintStartberechtigungenDialog } from "@/client/components/squads/PrintStartberechtigungenDialog";
import { NiceSignaturePacketsDialog } from "@/client/components/squads/SignaturePacketsDialog";
import { IconButton } from "@/client/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/DropdownMenu";
import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { FileCheck2, FileSignature, MoreVertical, Pen, Printer } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { z } from "zod";

const Page: NextPage = () => {
  const router = useRouter();
  const squadId = z.string().nullish().parse(router.query.squadId);
  const [selectedAthleteIds, setSelectedAthleteIds] = useState<string[]>([]);
  useEffect(() => setSelectedAthleteIds([]), [squadId]);
  const { data: squad } = api.competition.getCompetitionSquadById.useQuery(
    { id: squadId! },
    { enabled: !!squadId },
  );

  return (
    <Layout title={`${[squad?.name, squad?.year + ""].join(" ") ?? "Kader"}`}>
      <StandardContentLayout
        title={`${[squad?.name, squad?.year + ""].join(" ") ?? "Kader"}`}
        actions={[
          !!squadId ? (
            <IconButton
              key="update_squad_members"
              icon={Pen}
              title="Mitglieder"
              onClick={() =>
                NiceModal.show(NiceSquadMembersDialog, { squadId })
              }
            >
              Mitglieder
            </IconButton>
          ) : null,
          !!squadId ? (
            <DropdownMenu key="squad_actions">
              <DropdownMenuTrigger asChild>
                <IconButton
                  icon={MoreVertical}
                  title="Options"
                  variant="outline"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  disabled={!selectedAthleteIds.length}
                  onClick={() =>
                    NiceModal.show(NicePrintStartberechtigungenDialog, {
                      squadId,
                      athleteIds: selectedAthleteIds,
                    })
                  }
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Blanko-Startberechtigungen drucken ...
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={!selectedAthleteIds.length}
                  onClick={() =>
                    NiceModal.show(NicePrintStartberechtigungenDialog, {
                      squadId,
                      athleteIds: selectedAthleteIds,
                      signed: true,
                    })
                  }
                >
                  <FileCheck2 className="mr-2 h-4 w-4" />
                  Unterschriebene Startberechtigungen drucken ...
                </DropdownMenuItem>
                <DropdownMenuItem disabled={!selectedAthleteIds.length} onClick={() => NiceModal.show(NiceSignaturePacketsDialog, { squadId, athleteIds: selectedAthleteIds, publishImmediately: true })}>
                  <FileSignature className="mr-2 h-4 w-4" />
                  Zur Unterschrift veröffentlichen ...
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => NiceModal.show(NiceSignaturePacketsDialog, { squadId })}>
                  <FileSignature className="mr-2 h-4 w-4" />
                  Unterschriften verwalten ...
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null,
        ].flatMap((e) => (e ? [e] : []))}
      >
        {!!squadId && (
          <SquadAthletesList
            squadId={squadId}
            selected={selectedAthleteIds}
            onSelectedChange={setSelectedAthleteIds}
          />
        )}
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
