import { useAppTranslations } from "@/i18n/app.translations";
import { api } from "@/utils/api";
import {
  Cog,
  Contact,
  GraduationCap,
  Home,
  InfoIcon,
  LineChart,
  LogOut,
  LucideIcon,
  Medal,
  MenuIcon,
  Plus,
  Users,
  XIcon,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { ReactElement, ReactNode, useState } from "react";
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
} from "./shadcn/AlertDialog";
import { Avatar, AvatarFallback, AvatarImage } from "./shadcn/Avatar";
import { Button, IconButton } from "./shadcn/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./shadcn/DropdownMenu";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./shadcn/Form";
import { Input } from "./shadcn/Input";
import { Tooltip, TooltipContent, TooltipTrigger } from "./shadcn/Tooltip";
import { H2 } from "./typography/Typography";

interface LayoutProps {
  children: ReactNode;
  title: string;
}

const Navigation = () => {
  const t = useAppTranslations();
  const { data: trainingGroups } = api.trainingGroup.allTrainingGroups.useQuery(
    undefined,
    {
      staleTime: Infinity,
      cacheTime: Infinity,
    }
  );

  const entries: {
    label: string;
    href: string;
    icon: LucideIcon;
    subEntries?: { label: string; href: string }[];
  }[] = [
    { label: t.Navigation.Dashboard, href: "/dashboard", icon: Home },
    { label: t.Navigation.Athletes, href: "/athlete", icon: Contact },
    {
      label: t.Navigation.TrainingGroups,
      href: "/trainingGroup",
      icon: Users,
      subEntries:
        trainingGroups?.map((g) => ({
          label: g.name,
          href: `/trainingGroup/${g.id}`,
        })) ?? [],
    },
    { label: t.Navigation.Analytics, href: "/analytics", icon: LineChart },
    {
      label: t.Navigation.Competitions,
      href: "/competition/feed",
      icon: Medal,
    },
    { label: t.Navigation.Courses, href: "/course", icon: GraduationCap },
  ];

  return (
    <div className="relative flex h-screen flex-col justify-between bg-gradient-to-br from-[#1689cd] to-[#9a2ecc] p-5 pt-16">
      <div className="absolute left-0 top-0 w-full h-full bg-muted opacity-[85%]" />
      <nav className={`text-[#381c67] top-0 z-10`}>
        <ul className="flex flex-col">
          {entries.map((entry, index) => {
            const IconComp = entry.icon;
            return (
              <React.Fragment key={`naventry_${index}`}>
                <Link href={entry.href} className="">
                  <li className="flex flex-row gap-5 rounded-lg p-4 hover:bg-primary/10">
                    <IconComp />
                    {entry.label}
                  </li>
                </Link>
                <div className="pl-16">
                  {entry.subEntries?.map((subEntry, subEntryIndex) => (
                    <Link
                      key={`naventry_${index}_subEntry_${subEntryIndex}`}
                      href={subEntry.href}
                      className=""
                    >
                      <li className="text-sm gap-2 rounded-lg p-2 hover:bg-primary/10 overflow-hidden text-ellipsis">
                        {subEntry.label}
                      </li>
                    </Link>
                  ))}
                </div>
              </React.Fragment>
            );
          })}
        </ul>
      </nav>
      <AvatarUserSettings />
    </div>
  );
};

const personalOrgTooltip =
  "This is your personal organization. Use it to play around with the app.";

const AvatarUserSettings = () => {
  const { data: session } = useSession({ required: true });
  const { data: organization } = api.organization.getById.useQuery(
    { id: session?.user.membership?.organizationId! },
    { enabled: !!session?.user?.membership?.organizationId }
  );

  const username = session?.user?.name ?? session?.user.email ?? "";

  return (
    <UserSettingsPopover>
      <button className="flex items-center rounded-lg p-2 hover:bg-primary/10 z-10">
        <Avatar className="shadow-sm shadow-muted-foreground">
          {!!session?.user.image && (
            <AvatarImage src={session?.user.image} alt="profile picture" />
          )}
          <AvatarFallback className="bg-primary text-primary-foreground">
            {username
              .split(" ")
              .slice(0, 2)
              .filter(Boolean)
              .map((part) => part.trim()[0])}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col items-start overflow-hidden">
          <span title={username} className="text-[#381c67] ml-4 truncate">
            {username}
          </span>
          {organization?.isPersonal ? (
            <span
              title={personalOrgTooltip}
              className="ml-4 text-xs text-[#381c67]/60 truncate"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    Personal Organization{" "}
                    <InfoIcon className="inline text-foreground w-3 -mt-1" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>{personalOrgTooltip}</TooltipContent>
              </Tooltip>
            </span>
          ) : (
            <span
              title={organization?.name}
              className="ml-4 text-xs text-[#381c67]/60 truncate"
            >
              {organization?.name}
            </span>
          )}
        </div>
      </button>
    </UserSettingsPopover>
  );
};

const UserSettingsPopover = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const utils = api.useContext();
  const { data: session, update: updateSession } = useSession({
    required: true,
  });
  const { mutateAsync: setActiveOrganization } =
    api.organization.setActive.useMutation();
  const { data: organizations } = api.organization.allOrganizations.useQuery(
    undefined,
    { enabled: !!session?.user }
  );

  const [createOrganizationFormOpen, setCreateOrganizationFormOpen] =
    useState(false);

  return (
    <>
      <CreateNewOrganizationDialog
        open={createOrganizationFormOpen}
        onOpenChange={setCreateOrganizationFormOpen}
      />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Organizations</DropdownMenuLabel>
          {organizations?.map((org) => {
            if (org.id === session?.user.membership?.organizationId) {
              return (
                <Link key={`changeorg_${org.id}`} href={"/organization"}>
                  <DropdownMenuItem asChild>
                    <div className="flex flex-row gap-1 justify-between">
                      <span>
                        {org.isPersonal ? "Personal Organization" : org.name}
                      </span>
                      <Cog className="w-3" />
                    </div>
                  </DropdownMenuItem>
                </Link>
              );
            } else {
              return (
                <DropdownMenuItem
                  key={`changeorg_${org.id}`}
                  onClick={async () => {
                    await setActiveOrganization({ organizationId: org.id });
                    await updateSession();
                    await utils.invalidate();
                    // TODO: Find a good strategy to navigate the user when he/she changes the org.
                  }}
                >
                  {org.isPersonal ? "Personal Organization" : org.name}
                </DropdownMenuItem>
              );
            }
          })}
          <DropdownMenuItem
            onClick={() => setCreateOrganizationFormOpen(true)}
            asChild
          >
            <div className="flex flex-row gap-1 justify-between">
              <span>Create new</span>
              <Plus className="w-3" />
            </div>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => signOut({ callbackUrl: "/", redirect: false })}
            asChild
          >
            <div className="flex flex-row gap-1 justify-between">
              <span>Log out</span>
              <LogOut className="w-3" />
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

const CreateNewOrganizationDialog = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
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
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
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

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div>
      <Head>
        <title>Lifesaving Team - {title}</title>
      </Head>
      <div className="grid grid-cols-only-content lg:grid-cols-sidebar-content 2xl:grid-cols-sidebar-content-sidebar">
        <div className="sticky top-0 hidden h-screen lg:block">
          <Navigation />
        </div>
        <div className="flex justify-center">
          <div className="w-full max-w-7xl">
            <main className="w-full p-2 pt-16 lg:p-6">{children}</main>
          </div>
        </div>
      </div>
      <div>
        <div className="fixed lg:hidden">
          {isMenuOpen && (
            <div className="fixed top-0 h-full w-full">
              <Navigation />
            </div>
          )}
          <Button
            variant="outline"
            className="fixed right-4 top-4 bg-white p-0.5 px-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <XIcon className="h-7 w-7" />
            ) : (
              <MenuIcon className="h-7 w-7" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export const StandardContentLayout = ({
  title,
  children,
  actions,
}: {
  title?: string;
  actions?: ReactElement<typeof IconButton>[];
  children?: ReactNode;
}) => {
  return (
    <div className="flex flex-col gap-5">
      <H2 className="inline-flex flex-row w-full items-center justify-between gap-2 md:flex-row">
        <span className="overflow-ellipsis">{title}</span>
        <div className="flex flex-row gap-5 items-center">{actions}</div>
      </H2>
      {children}
    </div>
  );
};

export default Layout;
