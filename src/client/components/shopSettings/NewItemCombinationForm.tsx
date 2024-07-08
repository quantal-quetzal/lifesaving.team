import { api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/Form";
import { Input, numberFieldProps } from "../ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/Select";

const schema = z.object({
  sizeId: z.bigint(),
  variantId: z.bigint(),
  price: z.number().nonnegative(),
  stock: z.number().int().nullable(),
});

export const NewItemCombinationForm = ({
  itemId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  itemId: bigint;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const form = useForm<z.infer<typeof schema>>({
    defaultValues: {
      sizeId: BigInt(-1),
      variantId: BigInt(-1),
      price: 0,
      stock: null,
    },
    resolver: zodResolver(schema),
  });

  const { data: item } = api.shopSettings.getItemById.useQuery({ itemId });

  const utils = api.useContext();
  // Assuming you have the following queries for sizes and variants
  const { data: sizes } = api.shopSettings.allItemSizes.useQuery(
    { shopId: item?.shopId! },
    { enabled: !!item?.shopId },
  );
  const { data: variants } = api.shopSettings.allItemVariants.useQuery(
    { shopId: item?.shopId! },
    { enabled: !!item?.shopId },
  );

  const { mutateAsync: createItemCombination } =
    api.shopSettings.createItemCombination.useMutation({
      onSettled: () => utils.shopSettings.invalidate(),
    });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      await createItemCombination({ ...values, itemId });

      if (afterSuccessfulSubmit) afterSuccessfulSubmit();
    } finally {
      if (afterSubmit) afterSubmit();
    }
  };

  return (
    <Form {...form}>
      <StyledForm
        id="NewItemCombinationForm"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        {/* Size Selector */}
        <FormField
          control={form.control}
          name="sizeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Size</FormLabel>
              <FormControl>
                <Select
                  value={field.value + ""}
                  onValueChange={(v) => field.onChange(Number(v))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sizes?.map((size) => (
                      <SelectItem
                        key={`select_size_${size.id}`}
                        value={size.id + ""}
                      >
                        {size.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* Variant Selector */}
        <FormField
          control={form.control}
          name="variantId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Variant</FormLabel>
              <FormControl>
                <Select
                  value={field.value + ""}
                  onValueChange={(v) => field.onChange(Number(v))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {variants?.map((variant) => (
                      <SelectItem
                        key={`select_variant_${variant.id}`}
                        value={variant.id + ""}
                      >
                        {variant.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* Price Input */}
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price</FormLabel>
              <FormControl>
                <Input {...field} {...numberFieldProps({ field })} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* Stock Input */}
        <FormField
          control={form.control}
          name="stock"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Stock</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  {...numberFieldProps({ field })}
                  placeholder="Leave empty for unlimited stock"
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
