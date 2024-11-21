import { Section } from "@/client/components/shop/Section";
import { ShopLayout } from "@/client/components/shop/ShopLayout";
import { Button } from "@/client/components/ui/Button";
import { Label } from "@/client/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/client/components/ui/Select";
import { Skeleton } from "@/client/components/ui/Skeleton";
import { useToast } from "@/client/components/ui/useToast";
import { useShopPathname } from "@/client/hooks/useShopPathname";
import { api } from "@/utils/api";
import { priceFormatter } from "@/utils/price";
import { createId as cuid } from "@paralleldrive/cuid2";
import { ChevronLeft } from "lucide-react";
import { NextPage } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useCart } from "../../../../client/hooks/useCart";

const Page: NextPage = () => {
  const toaster = useToast();
  const router = useRouter();
  const {
    query: { itemId, variantId, sizeId },
  } = router;

  const parsedItemId = z.string().nullish().parse(itemId);
  const parsedVariantId = z.string().nullish().parse(variantId);
  const parsedSizeId = z.string().nullish().parse(sizeId);

  const { data: item, isLoading: itemIsLoading } =
    api.shop.getItemById.useQuery(
      { itemId: parsedItemId!! },
      { enabled: !!parsedItemId },
    );

  const cart = useCart();
  const pathname = useShopPathname();

  const [combinationId, setCombinationId] = useState<string | null>(null);
  const selectedCombination =
    item?.combinations.find(
      (combination) => combination.id === combinationId,
    ) ?? item?.combinations[0];

  const availableVariants =
    item?.combinations
      .map((combination) => combination.variant)
      .filter(
        (value, index, arr) => arr.map((i) => i.id).indexOf(value.id) === index,
      )
      .sort((a, b) => a.id.localeCompare(b.id)) ?? [];
  const availableSizes =
    item?.combinations
      .filter(
        (combination) =>
          combination.variant.id === selectedCombination?.variant.id,
      )
      .map((combination) => combination.size)
      .filter(
        (value, index, arr) => arr.map((i) => i.id).indexOf(value.id) === index,
      )
      .sort((a, b) => a.label.localeCompare(b.label)) ?? [];

  useEffect(() => {
    if (!!parsedVariantId && !!parsedSizeId) {
      const selectedFromQueryParams = item?.combinations
        .filter((c) => c.variant.id === parsedVariantId)
        .find((c) => c.size.id === parsedSizeId)?.id;
      if (selectedFromQueryParams) {
        setCombinationId(selectedFromQueryParams);
      }
    }
  }, [item, variantId, sizeId]);

  const itemInStock =
    item &&
    cart &&
    selectedCombination &&
    (selectedCombination.stock === null || selectedCombination.stock > 0);

  return (
    <ShopLayout
      title={
        <div className="flex flex-row gap-1 items-center">
          <Link href={pathname}>
            <Button variant={"ghost"} size={"sm"}>
              <ChevronLeft className="w-6" />
            </Button>
          </Link>
          {item?.name ?? "Artikel"}
        </div>
      }
    >
      <Section>
        <div className="rounded border">
          <div className="grid md:grid-cols-2">
            <div className="">
              {itemIsLoading ? (
                <Skeleton className="w-full h-full" />
              ) : item?.images.length ? (
                <img
                  className=""
                  src={item.images[0]?.src}
                  alt={item.images[0]?.alt ?? undefined}
                />
              ) : (
                <div className="w-full h-full bg-neutral-50 flex items-center justify-center text-muted-foreground">
                  Kein Bild verfügbar.
                </div>
              )}
            </div>
            <div className="p2 md:p-5">
              <div className="flex flex-col p-3 px-5 gap-2">
                <h3 className="font-semibold">{item?.name}</h3>
                <p className="font-inter text-muted-foreground text-sm">
                  {item?.description}
                </p>
                <p>
                  {selectedCombination?.price
                    ? priceFormatter.format(selectedCombination?.price)
                    : "-,-- €"}
                </p>
                <div className="flex flex-row gap-5 pt-5">
                  <div>
                    <Label className="text-muted-foreground">Variante</Label>
                    <Select
                      value={
                        selectedCombination?.variant.id.toString() ?? undefined
                      }
                      onValueChange={(variant) => {
                        const variantId = variant;

                        const combinationsWithThisVariant =
                          item?.combinations.filter(
                            (combination) =>
                              combination.variant.id === variantId,
                          );

                        const selectedSize = selectedCombination?.size.id;
                        const matchingCombination =
                          combinationsWithThisVariant?.find(
                            (combination) =>
                              combination.size.id === selectedSize,
                          );

                        if (matchingCombination) {
                          setCombinationId(matchingCombination.id);
                        } else {
                          setCombinationId(
                            combinationsWithThisVariant?.[0]?.id ?? null,
                          );
                        }
                      }}
                      disabled={
                        !availableVariants.length ||
                        availableVariants.length < 2
                      }
                    >
                      <SelectTrigger>
                        {selectedCombination?.variant.label}
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {availableVariants.map((variant, index) => (
                            <SelectItem
                              key={`variant_${index}`}
                              value={variant.id + ""}
                            >
                              {variant.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Größe</Label>
                    <Select
                      value={
                        selectedCombination?.size.id.toString() ?? undefined
                      }
                      onValueChange={(size) => {
                        const sizeId = size;

                        const combinationsWithThisSize =
                          item?.combinations.filter(
                            (combination) => combination.size.id === sizeId,
                          );

                        const selectedVariant = selectedCombination?.variant.id;
                        const matchingCombination =
                          combinationsWithThisSize?.find(
                            (combination) =>
                              combination.variant.id === selectedVariant,
                          );

                        if (matchingCombination) {
                          setCombinationId(matchingCombination.id);
                        } else {
                          setCombinationId(
                            combinationsWithThisSize?.[0]?.id ?? null,
                          );
                        }
                      }}
                      disabled={
                        !availableSizes.length || availableSizes.length < 2
                      }
                    >
                      <SelectTrigger>
                        {selectedCombination?.size.label}
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {availableSizes.map((size, index) => (
                            <SelectItem
                              key={`size_${index}`}
                              value={size.id + ""}
                            >
                              {size.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  {!!selectedCombination &&
                    (selectedCombination.stock === null ||
                      selectedCombination.stock > 5) && (
                      <span className="text-xs italic text-green-700">
                        verfügbar
                      </span>
                    )}
                  {!!selectedCombination &&
                    selectedCombination.stock !== null &&
                    selectedCombination.stock > 0 &&
                    selectedCombination.stock <= 5 && (
                      <span className="text-xs italic text-yellow-700">
                        begrenzt verfügbar
                      </span>
                    )}
                  {!!selectedCombination &&
                    selectedCombination.stock !== null &&
                    selectedCombination.stock <= 0 && (
                      <span className="text-xs italic text-red-700">
                        aktuell nicht verfügbar
                      </span>
                    )}
                </div>
                {itemInStock && (
                  <div className="flex pt-5">
                    <Button
                      onClick={() => {
                        if (itemInStock) {
                          cart.addItem({
                            uid: cuid(),
                            itemId: item.id,
                            itemCombinationId: selectedCombination.id,
                            originalSelection: {
                              name: item.name,
                              description: item.description,
                              price: selectedCombination.price,
                              size: selectedCombination.size,
                              variant: selectedCombination.variant,
                              images: item.images.map((img) => ({
                                src: img.src,
                                alt: img.alt,
                              })),
                            },
                          });
                          toaster.toast({
                            title: "✅ Artikel zum Warenkorb hinzugefügt",
                            description: (
                              <span>
                                Möchtest du jetzt{" "}
                                <Link
                                  className="underline"
                                  href={`${pathname}/cart`}
                                >
                                  zum Warenkorb
                                </Link>{" "}
                                gehen oder{" "}
                                <Link
                                  className="underline"
                                  href={`${pathname}/`}
                                >
                                  andere Artikel
                                </Link>{" "}
                                durchstöbern?
                              </span>
                            ),
                          });
                        }
                      }}
                    >
                      In den Warenkorb
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Section>
    </ShopLayout>
  );
};

export default Page;
