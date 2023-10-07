import { CartItem, useCart } from "@/client/hooks/useCart";
import { Trash2 } from "lucide-react";
import { Button } from "../shadcn/Button";
import { Label } from "../shadcn/Label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "../shadcn/Select";

export const CartList = () => {
  const cart = useCart();

  return (
    <div className="flex flex-col gap-5">
      {!cart?.items?.length && (
        <span className="text-muted-foreground">
          Noch keine Artikel im Warenkorb
        </span>
      )}
      {cart?.items?.map((item) => {
        return <CartListItem item={item} />;
      })}
    </div>
  );
};

export const CartListItem = ({ item }: { item: CartItem }) => {
  const cart = useCart();
  return (
    <div className="rounded-md border w-full grid grid-cols-12">
      <div className="col-span-12 md:col-span-4">
        <img
          className="object-cover h-48 w-96"
          src="https://images.unsplash.com/photo-1545127398-14699f92334b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80"
          alt="Headphones"
        />
      </div>
      <div className="col-span-12 md:col-span-8 w-full flex flex-row">
        <div className="flex flex-col p-3 px-5 gap-2 flex-1 h-full">
          <h3 className="font-semibold">Kopfhörer "Rose"</h3>
          <p>€30,00</p>
          <div className="flex flex-row gap-5 pt-5">
            <div>
              <Label className="text-muted-foreground">Variante</Label>
              <Select value={item.variant ?? ""} disabled>
                <SelectTrigger>{item.variant ?? ""}</SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={item.variant ?? ""}>
                      {item.variant}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-muted-foreground">Größe</Label>
              <Select value={item.size ?? ""} disabled>
                <SelectTrigger>{item.size ?? ""}</SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={item.size ?? ""}>{item.size}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <div className="col-span-8 flex flex-col p-3 px-5 gap-2">
          <Button
            onClick={() => {
              cart?.removeItem(item);
            }}
            variant={"outline"}
            title="Artikel aus Warenkorb löschen"
          >
            <Trash2 className="w-6" />
          </Button>
        </div>
      </div>
    </div>
  );
};
