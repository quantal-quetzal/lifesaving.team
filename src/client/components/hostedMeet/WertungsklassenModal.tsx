import {
  wertungsklasseSchema,
  Wettkampf,
} from "@/server/competitions/competitionSchema";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save } from "lucide-react";
import { customAlphabet } from "nanoid";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import TransferList from "../general/TransferList";
import { IconButton } from "../ui/Button";
import { Checkbox } from "../ui/Checkbox";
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
import { Input, numberFieldProps } from "../ui/Input";
import { Label } from "../ui/Label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/Select";

type Wertungsklasse = z.infer<typeof wertungsklasseSchema>;

export const WertungsklassenModal = NiceModal.create(
  ({
    onWertungsklasseAdded,
    wettkampf,
    edit,
  }: {
    onWertungsklasseAdded: (wertungsklasse: Wertungsklasse) => void;
    wettkampf: Wettkampf;
    edit?: Wertungsklasse;
  }) => {
    const modal = useModal();

    const schema = wertungsklasseSchema;
    type FormSchema = z.infer<typeof schema>;

    const form = useForm<FormSchema>({
      defaultValues: {
        id: edit?.id ?? generateUniqueWertungsklassenId(wettkampf),
        name: edit?.name ?? "",
        geschlechtergetrennt: edit?.geschlechtergetrennt ?? "m/w",
        anzahlStarts: edit?.anzahlStarts ?? null,
        form: edit?.form ?? "Mehrkampf",
        juengsterGeburtsjahrgang: edit?.juengsterGeburtsjahrgang ?? 0,
        aeltesterGeburtsjahrgang: edit?.aeltesterGeburtsjahrgang ?? 0,
        disziplinen: edit?.disziplinen ?? [],
        anzahlGewerteteStartsImMehrkampf:
          edit?.anzahlGewerteteStartsImMehrkampf ?? 3,
      },
      resolver: zodResolver(schema),
    });

    const onSubmit: SubmitHandler<FormSchema> = async (values, event) => {
      onWertungsklasseAdded(values);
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
          <DialogHeader>Wertungsklasse</DialogHeader>
          <DialogDescription></DialogDescription>
          <Form {...form}>
            <StyledForm
              id="WertungsklasseForm"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <div className="flex gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                      <FormDescription>z.B. "13/14"</FormDescription>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="geschlechtergetrennt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Geschlechtergetrennt</FormLabel>
                      <Select
                        onValueChange={(v) => field.onChange(v as any)}
                        defaultValue={field.value ?? undefined}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {["m/w", "mixed", "nicht getrennt"].map((v) => (
                              <SelectItem key={v} value={v}>
                                {v}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex gap-4 items-end">
                <FormField
                  control={form.control}
                  name="juengsterGeburtsjahrgang"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>
                        jüngster
                        <br />
                        Geburtsjahrgang
                      </FormLabel>
                      <Input {...numberFieldProps({ field })} min={0} />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="aeltesterGeburtsjahrgang"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>
                        ältester
                        <br />
                        Geburtsjahrgang
                      </FormLabel>
                      <Input {...numberFieldProps({ field })} min={0} />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex gap-4 items-end">
                <FormField
                  control={form.control}
                  name="form"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Form</FormLabel>
                      <Select
                        onValueChange={(v) => field.onChange(v as any)}
                        defaultValue={field.value ?? undefined}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {["Mehrkampf", "Disziplinenwertung", "andere"].map(
                              (v) => (
                                <SelectItem key={v} value={v}>
                                  {v}
                                </SelectItem>
                              ),
                            )}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {form.watch("form") === "Mehrkampf" && (
                  <FormField
                    control={form.control}
                    name="anzahlGewerteteStartsImMehrkampf"
                    render={({ field }) => (
                      <FormItem className="w-40">
                        <FormLabel>
                          Anzahl
                          <br />
                          gewertete Starts
                        </FormLabel>
                        <Input
                          {...numberFieldProps({
                            field,
                            displayZeroAsEmptyString: false,
                          })}
                          min={1}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
              <div className="gap-4 border rounded-md p-4">
                <div className="flex flex-col gap-4">
                  <FormItem className="flex-1">
                    <Label className="flex gap-2 items-center">
                      <Checkbox
                        checked={!!form.watch("anzahlStarts")}
                        onCheckedChange={(e) =>
                          form.setValue(
                            "anzahlStarts",
                            !!e ? { min: 1, max: 6 } : undefined,
                            { shouldDirty: true, shouldValidate: true },
                          )
                        }
                      />
                      Anzahl Starts beschränken
                    </Label>
                  </FormItem>
                  {!!form.watch("anzahlStarts") && (
                    <div className="flex gap-4">
                      <FormField
                        control={form.control}
                        name="anzahlStarts.min"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>min. Anzahl Starts</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                {...numberFieldProps({
                                  field,
                                  displayZeroAsEmptyString: false,
                                })}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="anzahlStarts.max"
                        render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>max. Anzahl Starts</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                {...numberFieldProps({
                                  field,
                                  displayZeroAsEmptyString: false,
                                })}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </div>
              </div>
              <FormItem>
                <FormLabel>Disziplinen</FormLabel>
                <TransferList
                  labelLeft="verfügbar"
                  labelRight="ausgewählt"
                  selectedItemKeys={form
                    .watch("disziplinen")
                    .map((d) => d.disziplinId)}
                  onSelectionChanged={(keys) =>
                    form.setValue(
                      "disziplinen",
                      wettkampf.disziplinen
                        ?.filter((d) => keys.includes(d.id))
                        .map((d) => ({ disziplinId: d.id })) ?? [],
                    )
                  }
                  items={
                    wettkampf.disziplinen?.map((d) => ({
                      key: d.id,
                      label: (
                        <span>
                          <span className="tracking-tighter font-bold">
                            {d.strecke + " "}
                          </span>
                          <span className="tracking-tighter ">{d.name}</span>
                        </span>
                      ),
                    })) ?? []
                  }
                />
              </FormItem>
            </StyledForm>
          </Form>
          <DialogFooter>
            <IconButton
              icon={!!edit ? Save : Plus}
              form="WertungsklasseForm"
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

const generateUniqueWertungsklassenId = (wettkampf: Wettkampf) => {
  let foundUnique = false;
  let id = "";
  while (!foundUnique) {
    id = nanoid();
    foundUnique = !wettkampf.wertungsklassen?.wertungsklassen?.some(
      (d) => d.id === id,
    );
  }
  return id;
};
