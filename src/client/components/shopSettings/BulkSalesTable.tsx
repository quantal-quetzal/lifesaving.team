import { IconButton } from "@/client/components/ui/Button"; // Assuming you've imported this for the IconButton component
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/Table";
import { api } from "@/utils/api";
import { format } from "date-fns";
import { MoreVertical } from "lucide-react";

const BulkSalesTable = ({ shopId }: { shopId: bigint }) => {
  const { data: bulkSales } = api.shopSettings.allBulkSales.useQuery({
    shopId,
  });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Id</TableHead>
          <TableHead>Name/Beschreibung</TableHead>
          <TableHead>Dauer</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bulkSales?.map((bulkSale) => (
          <TableRow>
            <TableCell>{bulkSale.id.toString()}</TableCell>
            <TableCell>
              <div className="flex flex-col">
                <span>{bulkSale.name}</span>
                <span className="text-muted-foreground">
                  {bulkSale.description}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex flex-col">
                <span className="">
                  {format(bulkSale.start, "dd.MM.yyyy, HH:mm 'Uhr'")}
                </span>
                <span className="">
                  {format(bulkSale.end, "dd.MM.yyyy, HH:mm 'Uhr'")}
                </span>
              </div>
            </TableCell>
            <TableCell className="md:py-2">
              {/* <ItemDropdownMenu itemId={item.id}> */}
              <IconButton
                icon={MoreVertical}
                title="Item Options"
                variant={"outline"}
                size={"xs"}
              />
              {/* </ItemDropdownMenu> */}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default BulkSalesTable;
