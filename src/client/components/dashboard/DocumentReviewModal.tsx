import { RouterOutputs, api } from "@/utils/api";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import Fuse from "fuse.js";
import { Plus, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { NiceDeleteModal } from "../general/modals/DeleteModal";
import { Button, IconButton } from "../ui/Button";
import { Card } from "../ui/Card";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "../ui/Dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/Form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/Select";
import { useToast } from "../ui/useToast";
import { typeToString } from "./UnassignedDocumentsList";

type Athlete = RouterOutputs["athlete"]["allAthletes"][number];

const formSchema = z.object({
  documentId: z.bigint().positive(),
  athleteId: z.bigint().positive(),
});

const DocumentReviewModal = ({
  athleteDocumentId,
}: {
  athleteDocumentId: bigint;
}) => {
  const modal = useModal();
  const toast = useToast();

  const utils = api.useUtils();
  const { data: document } = api.athleteUpload.byId.useQuery({
    id: athleteDocumentId,
  });
  const { data: allAthletes } = api.athlete.allAthletes.useQuery();
  const { mutateAsync: assignDocument, isLoading: assignDocumentIsLoading } =
    api.athleteUpload.assignDocument.useMutation({
      onSettled: () => utils.athleteUpload.invalidate(),
    });
  const { mutateAsync: deleteDocument, isLoading: deleteDocumentIsLoading } =
    api.athleteUpload.deleteDocument.useMutation({
      onSettled: () => utils.athleteUpload.invalidate(),
    });
  const [allAthletesSorted, setAllAthletesSorted] =
    useState<typeof allAthletes>();
  useEffect(() => {
    if (allAthletes) {
      const sortedAthletes = [...allAthletes].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
      setAllAthletesSorted(sortedAthletes);
    }
  }, [allAthletes]);

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues: {
      documentId: BigInt(-1),
      athleteId: BigInt(-1),
    },
    resolver: zodResolver(formSchema),
  });
  useEffect(() => {
    if (document) {
      form.setValue("documentId", document.id, { shouldValidate: true });

      if (allAthletes?.length) {
        const fuse = new Fuse<Athlete>(allAthletes, { keys: ["name"] });
        const result = fuse.search({ name: document.athleteName });
        const athlete = result[0];
        if (athlete) {
          form.setValue("athleteId", athlete.item.id, { shouldValidate: true });
        }
      }
    }
  }, [document, allAthletes]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    await assignDocument(values);
    modal.remove();
    toast.toast({
      title: "Erfolgreich zugewiesen",
      description: `Das Dokument wurde als verifiziert markiert und ${allAthletes?.find((a) => a.id === values.athleteId)?.name} zugewiesen.`,
    });
  };

  return (
    <Dialog
      open={modal.visible}
      onOpenChange={(open) => {
        if (!open) modal.remove();
      }}
    >
      <DialogContent>
        <DialogTitle>Hochgeladenes Dokument zuordnen</DialogTitle>
        <Card className="p-2 mt-2">
          <ul className="flex flex-col gap-2">
            <li>
              <div className="">
                <span className="font-bold">
                  {document?.type ? typeToString({ type: document.type }) : ""}
                </span>
              </div>
            </li>
            <li>
              <div className="flex flex-col">
                <span>{document?.athleteName}</span>
                <span className="text-xs text-muted-foreground">
                  {"geb.: "}
                  {document?.dateOfBirth
                    ? format(new Date(document?.dateOfBirth), "dd.MM.yyyy")
                    : "Unbekanntes Datum"}
                </span>
              </div>
            </li>
            <li>
              <div className="flex flex-col">
                <span>{document?.uploaderEmail}</span>
                <span className="text-xs text-muted-foreground">
                  {"Unterzeichnet am.: "}
                  {document?.signatureDate
                    ? format(new Date(document?.signatureDate), "dd.MM.yyyy")
                    : "Unbekanntes Datum"}
                </span>
              </div>
            </li>
            <li>
              <div className="flex flex-col">
                <a
                  target="_blank"
                  href={document?.presignedGetUrl}
                  className="text-blue-400 underline"
                >
                  Dokument in neuem Tab Öffnen
                </a>
              </div>
            </li>
          </ul>
        </Card>
        <Form {...form}>
          <StyledForm
            className="my-4"
            id="DocumentReviewForm"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              control={form.control}
              name="athleteId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Diesem Athlet zuordnen</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={(v) => field.onChange(Number(v))}
                      value={field.value + ""}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {allAthletesSorted?.map((a) => (
                            <SelectItem value={a.id + ""}>
                              <div className="flex flex-col items-start">
                                {a.name}
                                <span className="text-muted-foreground text-xs">
                                  {a.dateOfBirth
                                    ? format(
                                        new Date(a.dateOfBirth),
                                        "dd.MM.yyyy",
                                      )
                                    : ""}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormDescription>
                    Das Dokument wird automatisch als verifiziert markiert.
                    Bitte prüfen ob das Dokument korrekt ausgefüllt und
                    eingereicht wurde.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </StyledForm>
        </Form>
        <DialogFooter>
          <div className="flex w-full flex-col sm:flex-row justify-between gap-2">
            <IconButton
              variant={"destructive"}
              icon={Trash}
              disabled={assignDocumentIsLoading && deleteDocumentIsLoading}
              loading={deleteDocumentIsLoading}
              type="button"
              title="Löschen"
              onClick={() =>
                NiceModal.show(NiceDeleteModal, {
                  title: "Wirklich löschen?",
                  description:
                    "Soll das Dokument wirklich unwiderruflich werden?",
                  onConfirm: async () => {
                    if (document) {
                      await deleteDocument({ documentId: document.id });
                      modal.remove();
                      toast.toast({
                        title: "Gelöscht",
                        description: `Das Dokument wurde gelöscht.`,
                      });
                    }
                  },
                })
              }
            >
              Löschen
            </IconButton>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                variant={"outline"}
                disabled={assignDocumentIsLoading && deleteDocumentIsLoading}
                type="button"
                title="Abbrechen"
                onClick={() => modal.remove()}
              >
                Abbrechen
              </Button>
              <IconButton
                form="DocumentReviewForm"
                icon={Plus}
                disabled={assignDocumentIsLoading && deleteDocumentIsLoading}
                loading={assignDocumentIsLoading}
                type="submit"
                title="Zuordnen"
              >
                Zuordnen
              </IconButton>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NiceDocumentReviewModal = NiceModal.create(DocumentReviewModal);
