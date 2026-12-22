import { Toaster } from "@/client/components/ui/Toaster";
import "@/styles/globals.css";
import "@/styles/coach.css";
import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { type Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { type AppType } from "next/app";
import Head from "next/head";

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

        <meta
          property="og:title"
          content="Lifesaving Team - Manage Your Team Like Never Before"
        />
        <meta
          property="og:description"
          content="See your athletes, manage their certificates, print their documents, and track their performances, all in one place."
        />
        <meta property="og:image" content="https://lifesaving.team/og.png" />
        <meta property="og:url" content="https://lifesaving.team" />
        <meta property="og:type" content="website" />
        <meta property="og:image:width" content="1007" />
        <meta property="og:image:height" content="327" />
        <meta property="og:site_name" content="Lifesaving Team" />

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
