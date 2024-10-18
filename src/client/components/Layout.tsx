"use client";

import { useAppTranslations } from "@/i18n/app.translations";
import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { useWindowScroll } from "@uidotdev/usehooks";
import {
  ArrowLeftRight,
  Cog,
  Contact,
  Home,
  Info,
  LineChart,
  ListChecks,
  LogOut,
  LucideIcon,
  Medal,
  MenuIcon,
  Plus,
  ShoppingCart,
  Users,
  XIcon,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Head from "next/head";
import Link from "next/link";
import React, { ReactElement, ReactNode, useState } from "react";
import { useRole } from "../hooks/useRole";
import { cn } from "../utils";
import { NiceCreateNewOrganizationModal } from "./general/modals/CreateNewOrganizationModal";
import { H2 } from "./typography/Typography";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/Avatar";
import { IconButton } from "./ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

const Navigation = ({ onLinkClick }: { onLinkClick?: () => void }) => {
  const t = useAppTranslations();
  const role = useRole();
  const { data: trainingGroups } = api.trainingGroup.allTrainingGroups.useQuery(
    undefined,
    { staleTime: Infinity },
  );
  const { data: squads } = api.competition.getAllCompetitionSquads.useQuery(
    undefined,
    { staleTime: Infinity },
  );

  const { data: shop } = api.shopSettings.getFirstShop.useQuery(undefined, {
    staleTime: Infinity,
  });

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
      href: "/app/meet",
      icon: Medal,
    },
    {
      label: "Kader",
      href: "/squad",
      icon: ListChecks,
      subEntries: squads?.map((squad) => ({
        label: [squad.name, squad.year].join(" "),
        href: `/squad/${squad.id}`,
      })),
    },
    role.isOwner && !!shop
      ? {
          label: t.Navigation.Shop.title,
          href: `/shop-settings/${shop.id}`,
          icon: ShoppingCart,
          subEntries: [
            {
              label: t.Navigation.Shop.items,
              href: `/shop-settings/${shop.id}/items`,
            },
            {
              label: t.Navigation.Shop.orders,
              href: `/shop-settings/${shop.id}/orders`,
            },
            {
              label: t.Navigation.Shop.bulkSales,
              href: `/shop-settings/${shop.id}/bulkSales`,
            },
          ],
        }
      : undefined,
  ].flatMap((e) => (e ? [e] : []));

  return (
    <div className="relative flex h-screen flex-col gap-2 bg-gradient-to-br from-[#1689cd] to-[#9a2ecc] p-5">
      <div className="absolute left-0 top-0 w-full h-full bg-muted opacity-[85%]" />
      <AvatarUserSettings />
      <nav
        className={`text-[#381c67] dark:text-white top-0 z-20 overflow-y-auto`}
      >
        <ul className="flex flex-col">
          {entries.map((entry, index) => {
            const IconComp = entry.icon;
            return (
              <React.Fragment key={`naventry_${index}`}>
                <Link href={entry.href} className="" onClick={onLinkClick}>
                  <li className="flex flex-row gap-6 rounded-lg py-2 px-4 hover:bg-primary/10">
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
                      onClick={onLinkClick}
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
    </div>
  );
};

const PersonalOrgTooltipContent = () => {
  const { data: session } = useSession({
    required: true,
  });
  const { data: organizations } = api.organization.allOrganizations.useQuery(
    undefined,
    { enabled: !!session?.user, staleTime: Infinity },
  );
  return (
    <>
      Dies ist deine persönliche Organisation. Benutze sie um die App
      auszuprobieren.{" "}
      {organizations?.length === 1 && (
        <span>
          <a
            className="underline"
            href="#createNewOrganization"
            onClick={() => NiceModal.show(NiceCreateNewOrganizationModal)}
          >
            Erstelle eine neue Organisation
          </a>{" "}
          um damit zu arbeiten und andere dazu einzuladen.
        </span>
      )}
    </>
  );
};

const AvatarUserSettings = () => {
  const { data: session } = useSession({ required: true });
  const { data: organization } = api.organization.getById.useQuery(
    { id: session?.user.membership?.organizationId! },
    {
      enabled: !!session?.user?.membership?.organizationId,
      staleTime: Infinity,
    },
  );

  const username = session?.user?.name ?? session?.user.email ?? "";

  return (
    <UserSettingsPopover>
      <button className="flex items-center rounded-lg p-2 hover:bg-primary/10 z-20">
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
        <div className="flex flex-col items-start">
          <span className="text-[#381c67] dark:text-white font-semibold ml-4 max-w-[210px] truncate">
            {organization?.isPersonal
              ? "Personal Organization"
              : organization?.name}
          </span>
          <span
            title={username}
            className="ml-4 text-xs text-[#381c67]/60 dark:text-white/60 max-w-[220px] truncate"
          >
            {username}
          </span>
        </div>
      </button>
    </UserSettingsPopover>
  );
};

const UserSettingsPopover = ({ children }: { children: ReactNode }) => {
  const utils = api.useContext();
  const { data: session, update: updateSession } = useSession({
    required: true,
  });
  const { mutateAsync: setActiveOrganization } =
    api.organization.setActive.useMutation();
  const { data: organizations } = api.organization.allOrganizations.useQuery(
    undefined,
    { enabled: !!session?.user, staleTime: Infinity },
  );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Organizations</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <Link href={"/organization"}>
            <DropdownMenuItem>
              <Cog className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
          </Link>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <ArrowLeftRight className="mr-2 h-4 w-4" />
              Switch
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {organizations?.map((org) => {
                if (org.id === session?.user.membership?.organizationId) {
                  return (
                    <DropdownMenuItem
                      disabled
                      key={`currentorg_${org.id}`}
                      asChild
                    >
                      <div className="flex flex-row gap-1 justify-between">
                        <span>
                          {org.isPersonal ? "Personal Organization" : org.name}
                        </span>
                      </div>
                    </DropdownMenuItem>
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
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem
            onClick={() => NiceModal.show(NiceCreateNewOrganizationModal)}
          >
            <>
              <Plus className="mr-2 h-4 w-4" />
              <span>Create new</span>
            </>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => signOut({ callbackUrl: "/auth/signIn?logout=1" })}
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const { data: session } = useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [{ y: scrollPosition }] = useWindowScroll();

  return (
    <div>
      {!!title && (
        <Head>
          <title>Lifesaving Team - {title}</title>
        </Head>
      )}
      <div className="flex flex-row items-center justify-center bg-orange-200">
        {session?.user.membership?.organization.isPersonal && (
          <Popover>
            <PopoverTrigger>
              <div className="flex flex-row gap-2 w-full text-xs text-[#381c67] p-0.5 items-center justify-center">
                <Info className="w-4" />
                Personal Organization
              </div>
            </PopoverTrigger>
            <PopoverContent>
              <PersonalOrgTooltipContent />
            </PopoverContent>
          </Popover>
        )}
      </div>
      <div className="grid grid-cols-only-content lg:grid-cols-sidebar-content 2xl:grid-cols-sidebar-content-sidebar">
        <div className="sticky top-0 hidden h-screen lg:block">
          <Navigation />
        </div>
        <div className="flex justify-center">
          <div className="w-full max-w-7xl">
            <main className="w-full p-2 lg:p-6">
              {/* <Breadcrumbs /> */}
              {children}
            </main>
          </div>
        </div>
      </div>
      <div>
        <div className="fixed lg:hidden">
          {isMenuOpen && (
            <div className="fixed top-0 h-full w-full">
              <Navigation onLinkClick={() => setIsMenuOpen(false)} />
            </div>
          )}
          <button
            className={cn(
              "fixed right-2.5 top-2.5 bg-white rounded-md p-2 border transition-colors duration-300",
              !isMenuOpen && scrollPosition
                ? "bg-primary border-primary"
                : "bg-white",
            )}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <XIcon className="h-5" />
            ) : (
              <MenuIcon
                className={cn(
                  "h-5",
                  !scrollPosition ? "text-primary" : "text-white",
                )}
              />
            )}
          </button>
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
    <div className="flex flex-col gap-2 md:gap-5">
      <H2 className="inline-flex flex-col w-full items-start lg:items-center justify-between gap-2 lg:flex-row">
        <span className="overflow-ellipsis">{title}</span>
        <div className="flex flex-row gap-5 items-center">{actions}</div>
      </H2>
      {children}
    </div>
  );
};

export default Layout;
