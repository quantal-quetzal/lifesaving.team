import { Button } from "@/client/components/shadcn/Button";
import { Label } from "@/client/components/shadcn/Label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/client/components/shadcn/Select";
import { Section } from "@/client/components/shop/Section";
import { ShopLayout } from "@/client/components/shop/ShopLayout";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { useState } from "react";
import { useCart } from "../../../../client/hooks/useCart";

const Page: NextPage = () => {
  const router = useRouter();
  const {
    query: { itemId },
  } = router;

  const cart = useCart();

  const [availableVariants, setAvailableVariants] = useState([
    "Unisex",
    "Damen",
  ]);
  const [availableSizes, setAvailableSizes] = useState([
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "2XL",
  ]);

  const [variant, setVariant] = useState("Unisex");
  const [size, setSize] = useState("M");

  return (
    <ShopLayout title="Artikel">
      <Section>
        <div className="rounded border">
          <div className="grid md:grid-cols-2">
            <div className="">
              <img
                className="object-cover w-full"
                src="https://images.unsplash.com/photo-1545127398-14699f92334b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80"
                alt="Headphones"
              />
            </div>
            <div className="p2 md:p-5">
              <div className="flex flex-col p-3 px-5 gap-2">
                <h3 className="font-semibold">Kopfhörer "Rose"</h3>
                <p className="font-inter text-muted-foreground text-sm">
                  Lorem ipsum dolor sit amet. Ingudur mi spin. Lorem ipsum dolor
                  sit amet. Ingudur mi spin. Lorem ipsum dolor sit amet. Ingudur
                  mi spin.
                </p>
                <p>€30,00</p>
                <div className="flex flex-row gap-5 pt-5">
                  <div>
                    <Label className="text-muted-foreground">Variante</Label>
                    <Select
                      value={variant}
                      onValueChange={(v) => setVariant(v)}
                    >
                      <SelectTrigger>{variant}</SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {availableVariants.map((variant) => (
                            <SelectItem value={variant}>{variant}</SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Größe</Label>
                    <Select
                      value={size}
                      onValueChange={(size) => setSize(size)}
                    >
                      <SelectTrigger>{size}</SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {availableSizes.map((size) => (
                            <SelectItem value={size}>{size}</SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex pt-5">
                  <Button
                    onClick={() => {
                      if (cart && typeof itemId === "string") {
                        cart.addItem({
                          itemId: parseInt(itemId),
                          size,
                          variant,
                        });
                      }
                    }}
                  >
                    In den Warenkorb
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </ShopLayout>
  );
};

export default Page;
