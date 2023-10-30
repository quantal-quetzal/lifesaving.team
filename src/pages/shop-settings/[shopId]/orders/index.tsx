import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { Badge } from "@/client/components/shadcn/Badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/client/components/shadcn/Collapsible";
import { Separator } from "@/client/components/shadcn/Separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/shadcn/Table";
import { useAppTranslations } from "@/i18n/app.translations";
import { RouterOutputs, api } from "@/utils/api";
import { priceFormatter } from "@/utils/price";
import { format } from "date-fns";
import { ChevronDown } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";

const Expanded = ({
  order,
}: {
  order: RouterOutputs["shopSettings"]["getOrders"][number];
}) => {
  const invoiceAddress = order.customer?.invoiceAddress;

  return (
    <TableRow>
      <TableCell></TableCell>
      <TableCell colSpan={3}>
        <div className="flex flex-col md:flex-row gap-y-10 gap-x-16">
          <div id={`order-${order.id}-contact-info`} className="flex flex-col">
            <span className="font-bold mb-1">Rechnungsadresse</span>
            <span>{invoiceAddress?.fullName}</span>
            <span>{invoiceAddress?.addressLine1}</span>
            <span>{invoiceAddress?.addressLine2}</span>
            <span>
              {invoiceAddress?.postalCode} {invoiceAddress?.city}
            </span>
            <span className="font-bold mt-2 mb-1">Kontaktinformationen</span>
            <span>{order.customer?.email}</span>
            <span>{order.customer?.phone}</span>
          </div>
          <div id={`order-${order.id}-contact-info`} className="flex flex-col">
            <span className="font-bold mb-1">Bestellte Artikel</span>
            <ul>
              {order.orderedItems.map((orderedItem) => {
                return (
                  <li
                    key={`orderedItem-${orderedItem.item}`}
                    className="flex flex-row w-full justify-between gap-2"
                  >
                    <div className="flex gap-2">
                      <span className="text-muted-foreground">
                        Art.Nr. {orderedItem.itemCombinationId}
                      </span>
                      <span>{`${orderedItem.item.name}, Gr. ${orderedItem.size.label}, ${orderedItem.variant.label}`}</span>
                    </div>
                    <span className="font-bold">
                      {priceFormatter.format(orderedItem.price)}
                    </span>
                  </li>
                );
              })}
              <Separator className="my-2 bg-black" />
              <li className="flex flex-row w-full justify-between font-bold">
                <span>Summe</span>
                <span>
                  {priceFormatter.format(
                    order.orderedItems.reduce(
                      (prev, curr) => prev + curr.price,
                      0
                    ) ?? 0
                  )}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </TableCell>
    </TableRow>
  );
};

const Page: NextPage = () => {
  const router = useRouter();
  const shopId = Number(router.query.shopId);

  const t = useAppTranslations();
  const { data: orders } = api.shopSettings.getOrders.useQuery({
    shopId,
    filter: { status: ["COMPLETED", "CREATED"] },
  });

  return (
    <Layout title={t.ShopPage.OrdersTitle}>
      <StandardContentLayout title={t.ShopPage.OrdersTitle}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nr.</TableHead>
              <TableHead>Besteller*in</TableHead>
              <TableHead>Artikel</TableHead>
              <TableHead>Summe</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders?.map((order) => {
              return (
                <Collapsible key={"collapsible_" + order.id} asChild>
                  <>
                    <CollapsibleTrigger className="cursor-pointer" asChild>
                      <TableRow>
                        <TableCell className="md:w-[80px]">
                          <Badge variant={"secondary"}>{order.id}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <div className="flex flex-row gap-1">
                              <span>
                                {order.customer?.invoiceAddress.fullName}
                              </span>
                              <span className="text-xs text-green-600/60">
                                {order.status}
                              </span>
                            </div>
                            <span className="text-muted-foreground">
                              {format(order.date, "dd.MM.yyyy HH:mm")} Uhr
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="md:w-[120px]">
                          <div className="flex flex-row gap-1 justify-end items-center">
                            {order.orderedItems.length}{" "}
                            <span className="hidden sm:inline">Artikel </span>
                            <ChevronDown className="w-4" />
                          </div>
                        </TableCell>
                        <TableCell className="md:w-[100px] text-right">
                          {priceFormatter.format(
                            order.orderedItems.reduce(
                              (prev, curr) => curr.price + prev,
                              0
                            )
                          )}
                        </TableCell>
                      </TableRow>
                    </CollapsibleTrigger>
                    <CollapsibleContent asChild>
                      <Expanded order={order} />
                    </CollapsibleContent>
                  </>
                </Collapsible>
              );
            })}
          </TableBody>
        </Table>
      </StandardContentLayout>
    </Layout>
  );
};

export default Page;
