import { useRole } from "@/client/hooks/useRole";
import { api } from "@/utils/api";
import { Pen } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { StyledForm } from "../general/StyledForm";
import { IconButton } from "../shadcn/Button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../shadcn/Form";
import { Input } from "../shadcn/Input";

const schema = z.object({
  landesverband: z.string(),
  bezirk: z.string(),
  name: z.string(),
});

export const DLRG_Gliederung = ({
  organizationId,
}: {
  organizationId?: number;
}) => {
  const roles = useRole();

  const form = useForm<z.infer<typeof schema>>({
    defaultValues: {
      landesverband: "",
      bezirk: "",
      name: "",
    },
  });

  const utils = api.useContext();
  const { data: organization } = api.organization.getById.useQuery(
    { id: organizationId! },
    { enabled: !!organizationId }
  );

  const { mutateAsync: updateOrganization } =
    api.organization.update.useMutation({
      onSettled: () => utils.organization.invalidate(),
    });

  useEffect(() => {
    if (organization) {
      form.reset({
        landesverband: organization.dlrgGliederung.landesverband,
        bezirk: organization.dlrgGliederung.bezirk,
        name: organization.dlrgGliederung.name,
      });
    }
  }, [form, organization]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const submit = async (values: z.infer<typeof schema>) => {
    try {
      setIsSubmitting(true);
      if (!roles.isAdmin) return;

      await updateOrganization({
        dlrgGliederung: values,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    console.log(roles.isAdmin);
  }, []);

  return (
    <Form {...form}>
      <StyledForm onSubmit={form.handleSubmit(submit)}>
        <FormField
          control={form.control}
          name="landesverband"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Landesverband</FormLabel>
              <FormControl>
                <Input {...field} disabled={!roles.isAdmin || isSubmitting} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="bezirk"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bezirk</FormLabel>
              <FormControl>
                <Input {...field} disabled={!roles.isAdmin || isSubmitting} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gliederungsname</FormLabel>
              <FormControl>
                <Input {...field} disabled={!roles.isAdmin || isSubmitting} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {!!roles.isAdmin && (
          <IconButton
            icon={Pen}
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting || !form.formState.isDirty}
            title="Submit"
          >
            Update Organization
          </IconButton>
        )}
      </StyledForm>
    </Form>
  );
};
