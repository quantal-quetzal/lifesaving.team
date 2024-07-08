import { IconButton } from "@/client/components/ui/Button"; // Assuming you've imported this for the IconButton component
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/client/components/ui/Collapsible";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/Table";
import { api } from "@/utils/api";
import { priceFormatter } from "@/utils/price";
import { ChevronDown, MoreVertical } from "lucide-react";
import { ItemDropdownMenu } from "./ItemDropdownMenu";

const StockTable = ({ shopId }: { shopId: bigint }) => {
  const { data: items } = api.shopSettings.getItems.useQuery({ shopId });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Id</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Art.Nr.</TableHead>
          <TableHead>Variant</TableHead>
          <TableHead>Size</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead>Price</TableHead> {/* Added Price column */}
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items?.map((item) => (
          <Collapsible key={"collapsible_item_" + item.id} asChild>
            <>
              <CollapsibleTrigger className="cursor-pointer" asChild>
                <TableRow>
                  <TableCell>{item.id.toString()}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.combinations.length} Combinations</TableCell>
                  <TableCell colSpan={4}>
                    <ChevronDown className="w-4" />
                  </TableCell>
                  <TableCell className="md:py-2">
                    <ItemDropdownMenu itemId={item.id}>
                      <IconButton
                        icon={MoreVertical}
                        title="Item Options"
                        variant={"outline"}
                        size={"xs"}
                      />
                    </ItemDropdownMenu>
                  </TableCell>
                </TableRow>
              </CollapsibleTrigger>
              <CollapsibleContent asChild>
                <>
                  {item.combinations.map((combination) => (
                    <TableRow key={`item-${item.id}-comb-${combination.id}`}>
                      <TableCell></TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{combination.id.toString()}</TableCell>
                      <TableCell>{combination.variant.label}</TableCell>
                      <TableCell>{combination.size.label}</TableCell>
                      <TableCell>
                        {combination.stock === null
                          ? "Unlimited"
                          : combination.stock}
                      </TableCell>
                      <TableCell>
                        {priceFormatter.format(combination.price)}
                      </TableCell>{" "}
                      {/* Display price */}
                      <TableCell className="md:py-2">
                        <IconButton
                          icon={MoreVertical}
                          title="Combination Options"
                          variant={"outline"}
                          size={"xs"}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </>
              </CollapsibleContent>
            </>
          </Collapsible>
        ))}
      </TableBody>
    </Table>
  );
};

export default StockTable;
