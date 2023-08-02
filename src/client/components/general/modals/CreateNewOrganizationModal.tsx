import { api } from "@/utils/api";
import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../shadcn/AlertDialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../shadcn/Form";
import { Input } from "../../shadcn/Input";

const CreateNewOrganizationModal = () => {
  const modal = useModal();

  const utils = api.useContext();
  const { update: updateSession } = useSession();
  const { mutateAsync: setActiveOrganization } =
    api.organization.setActive.useMutation();
  const { mutateAsync: createOrganization, isLoading } =
    api.organization.create.useMutation();
  const schema = z.object({
    name: z.string().min(1),
  });
  const form = useForm<z.infer<typeof schema>>({
    defaultValues: { name: "" },
  });
  const onSubmit = async (values: z.infer<typeof schema>) => {
    const org = await createOrganization({
      name: values.name,
    });
    await setActiveOrganization({ organizationId: org.id });
    await updateSession();
    await utils.invalidate();
    form.reset();
    modal.remove();
  };

  return (
    <AlertDialog
      open={modal.visible}
      onOpenChange={(open) => {
        if (!open) modal.remove();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Create a new organization</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="flex flex-col gap-2">
              What's the name of your new organization? You can change it later,
              if you wish to.
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  name="CreateNewOrganizationDialogForm"
                >
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input
                            autoFocus={true}
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={form.handleSubmit(onSubmit)}>
            Create
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const NiceCreateNewOrganizationModal = NiceModal.create(
  CreateNewOrganizationModal
);
