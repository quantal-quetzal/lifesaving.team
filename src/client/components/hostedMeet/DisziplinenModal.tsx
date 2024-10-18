import {
  disziplinSchema,
  Wettkampf,
} from "@/server/competitions/competitionSchema";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save } from "lucide-react";
import { customAlphabet } from "nanoid";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { IconButton } from "../ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from "../ui/Dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/Form";
import { Input } from "../ui/Input";

type Disziplin = z.infer<typeof disziplinSchema>;

export const DisziplinenModal = NiceModal.create(
  ({
    onDisziplinAdded,
    wettkampf,
    edit,
  }: {
    onDisziplinAdded: (disziplin: Disziplin) => void;
    wettkampf: Wettkampf;
    edit?: Disziplin;
  }) => {
    const modal = useModal();

    const schema = disziplinSchema;
    type FormSchema = z.infer<typeof schema>;

    const form = useForm<FormSchema>({
      defaultValues: {
        id: edit?.id ?? generateUniqueDisciplineId(wettkampf),
        name: edit?.name ?? "",
        beschreibung: edit?.beschreibung ?? "",
      },
      resolver: zodResolver(schema),
    });

    const onSubmit: SubmitHandler<FormSchema> = async (values, event) => {
      onDisziplinAdded(values);
      modal.remove();
    };

    return (
      <Dialog
        open={modal.visible}
        onOpenChange={(open) => {
          if (!open) modal.remove();
        }}
      >
        <DialogContent>
          <DialogHeader>Disziplin</DialogHeader>
          <DialogDescription></DialogDescription>
          <Form {...form}>
            <StyledForm
              id="DisziplinForm"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                    <FormDescription>
                      z.B. "50m Retten einer Puppe"
                    </FormDescription>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="beschreibung"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Beschreibung</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="referenceId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Ggf. abweichender Name in der Auswertungssoftware
                    </FormLabel>
                    <FormDescription>
                      Für den Import in die Auswertungssoftware.
                      <br />
                      Sollte identisch sein mit dem Namen der Disziplin in
                      JAuswertung.
                      <br />
                      ACHTUNG: Doppelt vergebene Namen führen zu fehlerhaften
                      Imports.
                    </FormDescription>
                    <FormControl>
                      <Input {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </StyledForm>
          </Form>
          <DialogFooter>
            <IconButton
              icon={!!edit ? Save : Plus}
              form="DisziplinForm"
              type="submit"
              title="Submit"
            >
              {!!edit ? "Speichern" : "Hinzu"}
            </IconButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);

const alphabet = "123456789ABCDFGHIJKLMNPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const nanoid = customAlphabet(alphabet, 2);

const generateUniqueDisciplineId = (wettkampf: Wettkampf) => {
  let foundUnique = false;
  let id = "";
  while (!foundUnique) {
    id = nanoid();
    foundUnique = !wettkampf.disziplinen?.some((d) => d.id === id);
  }
  return id;
};
