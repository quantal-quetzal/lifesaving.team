import { useCart } from "@/client/hooks/useCart";
import { useShopPathname } from "@/client/hooks/useShopPathname";
import { useShopSlug } from "@/client/hooks/useShopSlug";
import { api } from "@/utils/api";
import { CartItem } from "@/utils/cart/types";
import { priceFormatter } from "@/utils/price";
import { zodResolver } from "@hookform/resolvers/zod";
import { ScanBarcode } from "lucide-react";
import { useRouter } from "next/router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { IconButton } from "../shadcn/Button";
import { Checkbox } from "../shadcn/Checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../shadcn/Form";
import { Input } from "../shadcn/Input";
import { Separator } from "../shadcn/Separator";
import { useToast } from "../shadcn/useToast";

const formSchema = z.object({
  firstName: z.string().min(1, "Bitte gib deinen Vornamen an."),
  lastName: z.string().min(1, "Bitte gib deinen Nachnamen an."),
  addressLine1: z.string().min(1, "Bitte gib deine Straße und Hausnummer an."),
  addressLine2: z.string().optional(),
  postalCode: z.string().min(1, "Bitte gib deine Postleitzahl an."),
  city: z.string().min(1, "Bitte gib deine Stadt an."),
  country: z.string().min(1, "Bitte gib dein Land an."),
  email: z
    .string()
    .email("Bitte gib eine gültige E-Mail-Adresse an.")
    .min(1, "Bitte gib deine E-Mail-Adresse an."),
  phone: z.string().min(1, "Bitte gib deine Telefonnummer an."),
  termsAccepted: z
    .boolean()
    .refine((value) => value === true, "Du musst die AGBs akzeptieren."),
  privacyAccepted: z
    .boolean()
    .refine(
      (value) => value === true,
      "Du musst die Datenschutzbestimmungen akzeptieren."
    ),
  emailConfirmationAccepted: z
    .boolean()
    .refine(
      (value) => value === true,
      "Hast du verstanden, dass wir dir im Anschluss eine E-Mail senden, in der du die Bestellung noch einmal bestätigen musst?"
    ),
});

export const Payment = () => {
  const { mutateAsync: invoice_createOrder } =
    api.shop.invoice_createOrder.useMutation();

  const form = useForm<z.infer<typeof formSchema>>({
    defaultValues: {
      firstName: "",
      lastName: "",
      addressLine1: "",
      addressLine2: "",
      postalCode: "",
      city: "",
      country: "Deutschland",
      email: "",
      phone: "",
      termsAccepted: false,
      privacyAccepted: false,
    },
    resolver: zodResolver(formSchema),
  });

  const shopPathname = useShopPathname();
  const router = useRouter();
  const cart = useCart();
  const toaster = useToast();

  const shopSlug = useShopSlug();
  const { data: shop } = api.shop.getShopBySlug.useQuery(
    { shopSlug },
    { staleTime: Infinity }
  );

  const [submitting, setSubmitting] = useState(false);

  console.log({ errors: form.formState.errors });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log("submitting");

    try {
      setSubmitting(true);
      if (cart?.items) {
        await invoice_createOrder({
          cart: {
            ...cart,
            items: cart.items,
          },
          customer: values,
          shopSlug: cart?.shopSlug,
        });
        toaster.toast({
          title: "Erfolg",
          description: "Ihre Bestellung wurde erfolgreich aufgegeben.",
        });
        cart?.clear();
        router.push(`${shopPathname}/successful-order-please-confirm`);
      }
    } catch (err) {
      toaster.toast({
        title: "Fehler",
        description:
          "Beim Aufgeben Ihrer Bestellung ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full bg-neutral-100 rounded-md p-5">
      <h2 className="text-lg font-semibold py-2">
        Zusammenfassung & Kaufabschluss
      </h2>
      <span className="text-sm text-muted-foreground py-2">
        Bitte prüfe die Bestellung noch einmal.
      </span>
      <div>
        <ul className="flex flex-col w-full text-sm">
          {cart?.items?.map((item) => {
            return (
              <ZusammenfassungListItem
                cartItem={item}
                price={item.originalSelection.price}
              />
            );
          })}
          <Separator className="my-2 bg-black" />
          <li className="flex flex-row w-full justify-between font-bold">
            <span>Summe</span>
            <span>
              {priceFormatter.format(
                cart?.items?.reduce(
                  (prev, curr) => prev + curr.originalSelection.price,
                  0
                ) ?? 0
              )}
            </span>
          </li>
        </ul>
      </div>
      <div className="h-6" />
      <span className="text-sm text-muted-foreground py-2">
        Und schließe sie hier ab.
      </span>
      <div className="border p-5 flex flex-col bg-white rounded-md">
        <Form {...form}>
          <StyledForm onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-row gap-5">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-primary">Vorname</FormLabel>
                    <FormControl>
                      <Input autoCapitalize="on" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-primary">Nachname</FormLabel>
                    <FormControl>
                      <Input autoCapitalize="on" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="addressLine1"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary">
                    Straße und Hausnummer
                  </FormLabel>
                  <FormControl>
                    <Input autoCapitalize="on" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex flex-row gap-5">
              <FormField
                control={form.control}
                name="postalCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-primary">Postleitzahl</FormLabel>
                    <FormControl>
                      <Input type="number" className="w-[120px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-primary">Stadt</FormLabel>
                    <FormControl>
                      <Input autoCapitalize="on" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary">E-Mail-Adresse</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-primary">Telefonnummer</FormLabel>
                  <FormControl>
                    <Input type="tel" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="termsAccepted"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="cb_termsAccepted"
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(!!checked)}
                      />
                      <label
                        htmlFor="cb_termsAccepted"
                        className="text-sm font-light leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Ich akzeptiere die{" "}
                        <a
                          target="_blank"
                          href={shop?.termsAndConditionsLink}
                          className="underline font-medium"
                        >
                          Geschäftsbedingungen
                        </a>{" "}
                        die ich mit Klick auf diesen Link einsehen konnte.
                      </label>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="privacyAccepted"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="cb_privacyAccepted"
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(!!checked)}
                      />
                      <label
                        htmlFor="cb_privacyAccepted"
                        className="text-sm font-light leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Ich akzeptiere die{" "}
                        <a
                          target="_blank"
                          href={shop?.privacyPolicyLink}
                          className="underline font-medium"
                        >
                          Datenschutzbestimmungen
                        </a>{" "}
                        die ich mit Klick auf diesen Link einsehen konnte.
                      </label>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="emailConfirmationAccepted"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="cb_emailConfirmationAccepted"
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(!!checked)}
                      />
                      <label
                        htmlFor="cb_emailConfirmationAccepted"
                        className="text-sm font-light leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Ich hab verstanden dass mir im Anschluss eine E-Mail
                        zugeschickt wird, in welcher ich die Bestellung noch
                        einmal bestätigen musst.
                      </label>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <IconButton
              title="Jetzt bestellen"
              icon={ScanBarcode}
              className="w-full"
              type="submit"
              loading={submitting}
              disabled={submitting}
            >
              <div className="flex flex-col">
                <span>Jetzt bestellen</span>
              </div>
            </IconButton>
          </StyledForm>
        </Form>
      </div>
    </div>
  );
};

const ZusammenfassungListItem = ({
  cartItem,
  price,
}: {
  cartItem: CartItem;
  price: number;
}) => {
  return (
    <li className="flex flex-row w-full justify-between">
      <span>{`${cartItem.originalSelection.name}, Gr. ${cartItem.originalSelection.size.label}, ${cartItem.originalSelection.variant.label}`}</span>
      <span className="font-bold">{priceFormatter.format(price)}</span>
    </li>
  );
};
