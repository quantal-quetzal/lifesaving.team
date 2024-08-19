import { volunteerAnzahlSchema } from "@/server/competitions/competitionSchema";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/Form";
import { Input, numberFieldProps } from "../ui/Input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/Select";

export const VolunteerModal = NiceModal.create(
  ({
    onVolunteerAdded,
    staffel,
  }: {
    onVolunteerAdded: (anzahl: z.infer<typeof volunteerAnzahlSchema>) => void;
    staffel: boolean;
  }) => {
    const modal = useModal();

    const schema = volunteerAnzahlSchema;
    type FormSchema = z.infer<typeof schema>;

    const form = useForm<FormSchema>({
      defaultValues: {
        qualifikation: "kampfrichter_f1",
        grundanzahl_pauschal: 0,
        zusaetzlichJeAnzahlTeilnehmer: 0,
      },
      resolver: zodResolver(schema),
    });

    const onSubmit: SubmitHandler<FormSchema> = async (values, event) => {
      onVolunteerAdded(values);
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
          <DialogHeader>Volunteers</DialogHeader>
          <DialogDescription></DialogDescription>
          <Form {...form}>
            <StyledForm
              id="VolunteerForm"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                control={form.control}
                name="qualifikation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Qualifikation</FormLabel>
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
                            { label: "Helfer", value: "helfer" },
                            {
                              label: "KaRi bel.",
                              value: "kampfrichter_beliebig",
                            },
                            { label: "KaRi F1", value: "kampfrichter_f1" },
                            { label: "KaRi E1", value: "kampfrichter_e1" },
                            { label: "KaRi D1", value: "kampfrichter_d1" },
                            { label: "KaRi E3", value: "kampfrichter_e3" },
                            { label: "KaRi D3", value: "kampfrichter_d3" },
                          ].map((v) => (
                            <SelectItem value={v.value}>{v.label}</SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="grundanzahl_pauschal"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Grundanzahl/Pauschal</FormLabel>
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
                name="zusaetzlichJeAnzahlTeilnehmer"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>
                      Zusätzliche je Anzahl {staffel ? "Staffeln" : "Starter"}
                    </FormLabel>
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
            </StyledForm>
          </Form>
          <DialogFooter>
            <IconButton
              icon={Plus}
              form="VolunteerForm"
              type="submit"
              title="Submit"
            >
              Hinzu
            </IconButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);
