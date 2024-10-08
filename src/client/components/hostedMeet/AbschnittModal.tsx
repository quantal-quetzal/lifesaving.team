import {
  abschnittSchema,
  Wettkampf,
} from "@/server/competitions/competitionSchema";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save } from "lucide-react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { DateInput } from "../DateInput";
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

export const formatTime = (value: number | null | undefined): string => {
  if (!value) return "";

  // Extract hours and minutes using integer division and modulus
  const hours = Math.floor(value / 100); // Integer division for hours (e.g., 930 -> 9)
  const minutes = value % 100; // Modulus for minutes (e.g., 930 -> 30)

  // Format as 'hh:mm', ensuring two digits for both hours and minutes
  return `${hours}:${minutes.toString().padStart(2, "0")} Uhr`;
};

type Abschnitt = z.infer<typeof abschnittSchema>;

export const AbschnittModal = NiceModal.create(
  ({
    onAbschnittAdded,
    wettkampf,
    edit,
  }: {
    onAbschnittAdded: (abschnitt: Abschnitt) => void;
    wettkampf: Wettkampf;
    edit?: Abschnitt;
  }) => {
    const modal = useModal();

    const schema = abschnittSchema;
    type FormSchema = z.infer<typeof schema>;

    const form = useForm<FormSchema>({
      defaultValues: {
        datum: edit?.datum ?? wettkampf.startDatum ?? null,
        beginn: edit?.beginn ?? null,
        einlass: edit?.einlass ?? null,
        kampfrichterbesprechung: edit?.kampfrichterbesprechung ?? null,
        teammanagerbesprechung: edit?.teammanagerbesprechung ?? null,
      },
      resolver: zodResolver(schema),
    });

    const onSubmit: SubmitHandler<FormSchema> = async (values, event) => {
      onAbschnittAdded(values);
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
          <DialogHeader>Abschnitt</DialogHeader>
          <DialogDescription></DialogDescription>
          <Form {...form}>
            <StyledForm
              id="AbschnittForm"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FormField
                control={form.control}
                name="datum"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Datum</FormLabel>
                    <div className="space-y-2">
                      <DateInput
                        value={field.value ?? undefined}
                        onChange={(d) =>
                          field.onChange(
                            d ?? wettkampf.startDatum ?? new Date(),
                          )
                        }
                        name="year"
                        className="w-full"
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="einlass"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Einlass</FormLabel>
                    <div className="flex gap-4">
                      <FormControl className="w-24">
                        <Input
                          {...numberFieldProps({ field })}
                          min={1}
                          placeholder="hhmm"
                        />
                      </FormControl>
                      <p className="flex items-center">
                        {field.value ? formatTime(field.value) + "" : ""}
                      </p>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="kampfrichterbesprechung"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Kampfrichterbesprechung</FormLabel>
                    <div className="flex gap-4">
                      <FormControl className="w-24">
                        <Input
                          {...numberFieldProps({ field })}
                          min={1}
                          placeholder="hhmm"
                        />
                      </FormControl>
                      <p className="flex items-center">
                        {field.value ? formatTime(field.value) + "" : ""}
                      </p>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="teammanagerbesprechung"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Teammanagerbesprechung</FormLabel>
                    <div className="flex gap-4">
                      <FormControl className="w-24">
                        <Input
                          {...numberFieldProps({ field })}
                          min={1}
                          placeholder="hhmm"
                        />
                      </FormControl>
                      <p className="flex items-center">
                        {field.value ? formatTime(field.value) + "" : ""}
                      </p>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="beginn"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Beginn/Erster Start</FormLabel>
                    <div className="flex gap-4">
                      <FormControl className="w-24">
                        <Input
                          {...numberFieldProps({ field })}
                          min={1}
                          placeholder="hhmm"
                        />
                      </FormControl>
                      <p className="flex items-center">
                        {field.value ? formatTime(field.value) + "" : ""}
                      </p>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </StyledForm>
          </Form>
          <DialogFooter>
            <IconButton
              icon={!!edit ? Save : Plus}
              form="AbschnittForm"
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
