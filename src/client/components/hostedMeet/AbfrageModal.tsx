import {
  abfrageSchema,
  Wettkampf,
} from "@/server/competitions/competitionSchema";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save } from "lucide-react";
import { customAlphabet } from "nanoid";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { Badge } from "../ui/Badge";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/Select";

type Abfrage = z.infer<typeof abfrageSchema>;

export const AbfrageModal = NiceModal.create(
  ({
    onAbfrageAdded,
    wettkampf,
    edit,
  }: {
    onAbfrageAdded: (abfrage: Abfrage) => void;
    wettkampf: Wettkampf;
    edit?: Abfrage;
  }) => {
    const modal = useModal();

    const schema = abfrageSchema;
    type FormSchema = z.infer<typeof schema>;

    const form = useForm<FormSchema>({
      defaultValues: {
        id: edit?.id ?? generateUniqueAbfrageId(wettkampf),
        abfrage: edit?.abfrage ?? "",
        info: edit?.info ?? "",
        type: edit?.type ?? "boolean",
      },
      resolver: zodResolver(schema),
    });

    const onSubmit: SubmitHandler<FormSchema> = async (values, event) => {
      onAbfrageAdded(values);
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
          <DialogHeader>Abfrage</DialogHeader>
          <DialogDescription></DialogDescription>
          <Form {...form}>
            <StyledForm id="AbfrageForm" onSubmit={form.handleSubmit(onSubmit)}>
              <FormField
                control={form.control}
                name="abfrage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Abfrage</FormLabel>
                    <FormDescription>
                      z.B. "Wie viele Gäste sind über 27 Jahre alt?"
                    </FormDescription>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Typ</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(v as any)}
                      defaultValue={field.value ?? undefined}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {[
                            { label: "Text", value: "text" },
                            { label: "Zahl", value: "number" },
                            { label: "Boolean", value: "boolean" },
                          ].map((v) => (
                            <SelectItem key={v.value} value={v.value}>
                              <Badge variant={"secondary"}>{v.label}</Badge>
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </StyledForm>
          </Form>
          <DialogFooter>
            <IconButton
              icon={!!edit ? Save : Plus}
              form="AbfrageForm"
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

const generateUniqueAbfrageId = (wettkampf: Wettkampf) => {
  let foundUnique = false;
  let id = "";
  while (!foundUnique) {
    id = nanoid();
    foundUnique = !wettkampf.abfragen?.abfragen?.some((d) => d.id === id);
  }
  return id;
};
