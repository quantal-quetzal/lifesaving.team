import Layout, { StandardContentLayout } from "@/client/components/Layout";
import { StyledForm } from "@/client/components/general/StyledForm";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/client/components/ui/Form";
import { Input } from "@/client/components/ui/Input";
import { Skeleton } from "@/client/components/ui/Skeleton";
import { useRole } from "@/client/hooks/useRole";
import { useAppTranslations } from "@/i18n/app.translations";
import { api } from "@/utils/api";
import { bigIntStringSchema } from "@/utils/queryParams";
import { zodResolver } from "@hookform/resolvers/zod";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const shopDetailsFormSchema = z.object({
  name: z.string(),
  slug: z.string().regex(/^[a-z](-?[a-z])*$/),
});

const Home: NextPage = () => {
  const router = useRouter();
  const shopId = bigIntStringSchema.parse(router.query.shopId);

  const t = useAppTranslations();
  const role = useRole();

  const shopDetailsForm = useForm<z.infer<typeof shopDetailsFormSchema>>({
    defaultValues: { name: "", slug: "" },
    resolver: zodResolver(shopDetailsFormSchema),
  });

  const { data: shop, isLoading: shopLoading } =
    api.shopSettings.getShopById.useQuery(
      { id: shopId },
      { enabled: role.isOwner },
    );
  useEffect(() => {
    if (shop) {
      shopDetailsForm.setValue("name", shop.name);
      shopDetailsForm.setValue("slug", shop.slug);
    }
  }, [shop]);

  if (!shop && !shopLoading) {
    return (
      <Layout title={t.ShopPage.Title}>
        <StandardContentLayout title={t.ShopPage.Title}>
          Du hast leider noch keinen Shop der hier angezeigt werden kann.
        </StandardContentLayout>
      </Layout>
    );
  }

  if (!shop && shopLoading) {
    return (
      <Layout title={t.ShopPage.Title}>
        <StandardContentLayout title={t.ShopPage.Title}>
          <div className="flex flex-col gap-5">
            <Skeleton className="h-[30px] w-[300px]" />
            <Skeleton className="h-[30px] w-[200px]" />
            <Skeleton className="h-[30px] w-[150px]" />
          </div>
        </StandardContentLayout>
      </Layout>
    );
  }

  return (
    <Layout title={t.ShopPage.Title}>
      <StandardContentLayout title={t.ShopPage.Title}>
        <div className="flex flex-col gap-5">
          <Form {...shopDetailsForm}>
            <StyledForm>
              <FormField
                control={shopDetailsForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input disabled {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={shopDetailsForm.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug</FormLabel>
                    <FormControl>
                      <Input disabled {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </StyledForm>
          </Form>
        </div>
      </StandardContentLayout>
    </Layout>
  );
};

export default Home;
