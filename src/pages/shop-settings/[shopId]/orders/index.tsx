import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { DatePickerPopover } from "@/client/components/general/DatePickerPopover";
import { NiceMitgliedsnummerDialog } from "@/client/components/shopSettings/MitgliedsnummerDialog";
import { OrdersDropdownMenu } from "@/client/components/shopSettings/OrdersDropdownMenu";
import { Badge } from "@/client/components/ui/Badge";
import { IconButton } from "@/client/components/ui/Button";
import { Checkbox } from "@/client/components/ui/Checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/client/components/ui/Collapsible";
import { Label } from "@/client/components/ui/Label";
import { Separator } from "@/client/components/ui/Separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/Table";
import { cn } from "@/client/utils";
import { useAppTranslations } from "@/i18n/app.translations";
import { RouterOutputs, api } from "@/utils/api";
import { priceFormatter } from "@/utils/price";
import NiceModal from "@ebay/nice-modal-react";
import { format } from "date-fns";
import { ChevronDown, MoreVertical, XCircle } from "lucide-react";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { z } from "zod";

const Expanded = ({
  order,
}: {
  order: RouterOutputs["shopSettings"]["getOrders"][number];
}) => {
  const invoiceAddress = order.customer?.invoiceAddress;

  return (
    <TableRow>
      <TableCell></TableCell>
      <TableCell colSpan={4}>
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
                      <span
                        className="text-muted-foreground max-w-32 truncate"
                        title={orderedItem.itemCombinationId}
                      >
                        Art.Nr. {orderedItem.itemCombinationId.toString()}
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
                      0,
                    ) ?? 0,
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
  const shopId = z.string().nullish().parse(router.query.shopId);

  const [fromDate, setFromDate] = useState<Date | undefined>();
  const [untilDate, setUntilDate] = useState<Date | undefined>();

  const t = useAppTranslations();
  const { data: orders } = api.shopSettings.getOrders.useQuery(
    {
      shopId: shopId!,
      filter: { status: ["COMPLETED", "CREATED"], fromDate, untilDate },
    },
    { enabled: !!shopId },
  );

  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => {
    if (orders) {
      const allOrderIds = orders?.map((o) => o.id) ?? [];
      setSelected(
        selected.filter((selected) => allOrderIds.includes(selected)),
      );
    }
  }, [orders]);

  const allSelected = orders?.every((order) => selected.includes(order.id));
  const setAllSelected = () => {
    if (allSelected) setSelected([]);
    else setSelected(orders?.map((order) => order.id) ?? []);
  };

  return (
    <Layout title={t.ShopPage.OrdersTitle}>
      <StandardContentLayout
        title={t.ShopPage.OrdersTitle}
        actions={[
          <OrdersDropdownMenu
            key={1}
            orderIds={selected}
            disabled={!selected.length}
          >
            <IconButton
              variant={selected.length ? "default" : "outline"}
              icon={MoreVertical}
              title="Options"
              size={"xs"}
            />
          </OrdersDropdownMenu>,
        ]}
      >
        <div className="flex flex-col md:flex-row gap-2 md:gap-5">
          <div className="flex flex-col gap-2">
            <Label>Nur Bestellungen zwischen</Label>
            <DatePickerPopover
              field={{
                value: fromDate,
                onChange: (val) => setFromDate(val),
              }}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>und</Label>
            <DatePickerPopover
              field={{
                value: untilDate,
                onChange: (val) => setUntilDate(val),
              }}
            />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <div className="flex justify-center items-center h-full">
                  <Checkbox
                    onClick={(e) => {
                      e.stopPropagation();
                      setAllSelected();
                    }}
                    checked={allSelected}
                    className=""
                  />
                </div>
              </TableHead>
              <TableHead className="hidden md:table-cell">Nr.</TableHead>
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
                        <TableCell className="w-[20px] ">
                          <div className="flex justify-center items-center h-full">
                            <Checkbox
                              checked={selected.includes(order.id)}
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelected([...selected, order.id]);
                                } else {
                                  setSelected(
                                    [...selected].filter((s) => s !== order.id),
                                  );
                                }
                              }}
                              className=""
                            />
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell md:w-[80px]">
                          <Badge variant={"secondary"}>
                            <span
                              className="max-w-32 truncate"
                              title={order.id}
                            >
                              {order.id}
                            </span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <div className="flex flex-col md:flex-row gap-1">
                              <span>
                                {order.customer?.invoiceAddress.fullName}
                              </span>
                              <div className="flex gap-1 text-xs items-start">
                                {order.status === "CREATED" && (
                                  <Badge
                                    title="Bestätigt"
                                    variant="outline"
                                    className="text-orange-600/60"
                                  >
                                    Unbestätigt
                                  </Badge>
                                )}
                                <Badge
                                  variant={"outline"}
                                  className={cn(
                                    "flex items-center",
                                    order.customer?.dlrgManagerMembershipNumber
                                      ? "text-blue-600/60"
                                      : "text-orange-600/60",
                                  )}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (order.customer?.id) {
                                      NiceModal.show(
                                        NiceMitgliedsnummerDialog,
                                        {
                                          customerId: order.customer.id,
                                          preset:
                                            order.customer
                                              .dlrgManagerMembershipNumber,
                                          customerName: [
                                            order.customer?.firstName,
                                            order.customer?.lastName,
                                          ]
                                            .filter(Boolean)
                                            .join(" "),
                                        },
                                      );
                                    }
                                  }}
                                >
                                  {order.customer
                                    ?.dlrgManagerMembershipNumber ? (
                                    `#${order.customer.dlrgManagerMembershipNumber}`
                                  ) : (
                                    <>
                                      <XCircle className="w-3 h-3 mr-1" />
                                      Mitgliedsnr.
                                    </>
                                  )}
                                </Badge>
                              </div>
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
                              0,
                            ),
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
