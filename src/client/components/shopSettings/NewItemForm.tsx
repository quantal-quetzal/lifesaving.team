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
} from "../shadcn/Form";
import { Input } from "../shadcn/Input";

// Define the validation schema using zod
const schema = z.object({
  name: z.string().nonempty("Name is required"),
  description: z.string().nonempty("Description is required"),
  imageUrl: z.string(),
});

export const NewItemForm = ({
  shopId,
  beforeSubmit,
  afterSubmit,
  afterSuccessfulSubmit,
}: {
  shopId: number;
  beforeSubmit?: () => void;
  afterSubmit?: () => void;
  afterSuccessfulSubmit?: () => void;
}) => {
  const form = useForm<z.infer<typeof schema>>({
    defaultValues: {
      name: "",
      description: "",
      imageUrl: "",
    },
    resolver: zodResolver(schema),
  });

  const utils = api.useContext();
  const { mutateAsync: createItem } = api.shopSettings.createItem.useMutation({
    onSettled: () => utils.shopSettings.invalidate(),
  });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      if (beforeSubmit) beforeSubmit();

      await createItem({
        ...values,
        shopId: shopId,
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
      <StyledForm id="NewItemForm" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Item Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image URL</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Paste image URL here" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </StyledForm>
    </Form>
  );
};
