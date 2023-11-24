import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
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
import { useToast } from "../ui/useToast";

// Define the validation schema using zod
const schema = z.object({
  bezeichnung: z.string(),
  datum: z.date(),
  zahlungsziel: z.number(),
  ust: z.number().default(0),
  rechnungsvermerk: z.string().default(""),
  buchhaltungskonto: z.string().default(""),
  steuerschluessel: z.string().default(""),
  kostenstelle: z.string().default(""),
  auswertungskennziffer: z.string().default(""),
});

export const PrintInvoicesCSVForm = ({
  orderIds,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  orderIds: number[];
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const form = useForm<z.infer<typeof schema>>({
    defaultValues: {
      bezeichnung: "",
      datum: new Date(),
      zahlungsziel: 14,
      ust: 0,
      rechnungsvermerk: "",
      buchhaltungskonto: "",
      steuerschluessel: "",
      kostenstelle: "",
      auswertungskennziffer: "",
    },
    resolver: zodResolver(schema),
  });
  const toaster = useToast();
  const utils = api.useContext();
  const { mutateAsync: exportInvoicesCsv, isLoading: isSubmitting } =
    api.shopSettings.export.invoicesCsv.useMutation({
      onSettled: () => utils.shopSettings.invalidate(),
    });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      const url = await exportInvoicesCsv({
        orderIds,
        rechnung: { ...values },
      });
      toaster.toast({
        title: "Rechnungsexport fertig",
        description: (
          <div>
            Du kannst den{" "}
            <a className="underline" href={url}>
              Rechnungsexport jetzt hier herunterladen.
            </a>
          </div>
        ),
      });

      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } catch (error) {
      console.error("Error creating new item:", error);
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm
        id="PrintInvoicesCSVForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="bezeichnung"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Rechnungsbezeichnung</FormLabel>
              <FormDescription>
                Bezeichnung wie sie auf der Rechnung erscheint.
              </FormDescription>
              <FormControl>
                <Input {...field} disabled={isSubmitting} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Zahlungsziel Field */}
        <FormField
          control={form.control}
          name="zahlungsziel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Zahlungsziel (Tage)</FormLabel>
              <FormControl>
                <Input
                  {...numberFieldProps({ field })}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Ust Field */}
        <FormField
          control={form.control}
          name="ust"
          render={({ field }) => (
            <FormItem>
              <FormLabel>MwSt.</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps({ field })}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Rechnungsvermerk Field */}
        <FormField
          control={form.control}
          name="rechnungsvermerk"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Rechnungsvermerk</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps({
                    field,
                    displayZeroAsEmptyString: true,
                  })}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Buchhaltungskonto Field */}
        <FormField
          control={form.control}
          name="buchhaltungskonto"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Buchhaltungskonto</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps({
                    field,
                    displayZeroAsEmptyString: true,
                  })}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Steuerschluessel Field */}
        <FormField
          control={form.control}
          name="steuerschluessel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Steuerschlüssel</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps({
                    field,
                    displayZeroAsEmptyString: true,
                  })}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Kostenstelle Field */}
        <FormField
          control={form.control}
          name="kostenstelle"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kostenstelle</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps({
                    field,
                    displayZeroAsEmptyString: true,
                  })}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* Auswertungskennziffer Field */}
        <FormField
          control={form.control}
          name="auswertungskennziffer"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Auswertungskennziffer</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps({
                    field,
                    displayZeroAsEmptyString: true,
                  })}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </StyledForm>
    </Form>
  );
};
