import { api } from "@/utils/api";
import { format } from "date-fns";
import { ExternalLink, FileCheck2 } from "lucide-react";

export const SignedDocumentsList = ({ athleteId }: { athleteId: string }) => {
  const { data } = api.signature.athleteDocuments.useQuery({ athleteId });
  if (!data?.length) return null;
  return <div className="mt-6"><h3 className="mb-2 font-semibold">Freigegebene Dokumente</h3><div className="space-y-2">{data.map(document => <a key={document.id} href={document.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-md border p-3 hover:bg-muted"><FileCheck2 className="h-5 w-5 text-green-600"/><span className="flex-1">{document.type === "START_AUTHORIZATION" ? "Startberechtigung" : "Selbsterklärung zum Gesundheitszustand"}</span><span className="text-xs text-muted-foreground">{format(document.signedAt, "dd.MM.yyyy")}</span><ExternalLink className="h-4 w-4"/></a>)}</div></div>;
};
