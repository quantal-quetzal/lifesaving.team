import { NiceCreateNewOrganizationModal } from "@/client/components/general/modals/CreateNewOrganizationModal";
import { NiceDeleteModal } from "@/client/components/general/modals/DeleteModal";
import { Toaster } from "@/client/components/shadcn/Toaster";
import "@/styles/globals.css";
import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { type Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { type AppType } from "next/app";
import Head from "next/head";

NiceModal.register("delete", NiceDeleteModal);
NiceModal.register("createNewOrganization", NiceCreateNewOrganizationModal);

const MyApp: AppType<{ session: Session | null }> = ({
  Component,
  pageProps: { session, ...pageProps },
}) => {
  return (
    <>
      <Head>
        <title>Lifesaving Team</title>
        <meta
          name="description"
          content="The software for managers in lifesaving sports"
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <SessionProvider session={session}>
        <TooltipProvider>
          <NiceModal.Provider>
            <Component {...pageProps} />
            <Toaster />
          </NiceModal.Provider>
        </TooltipProvider>
      </SessionProvider>
    </>
  );
};

export default api.withTRPC(MyApp);
