"use client";

import { Toaster } from "@/client/components/ui/Toaster";
import { type AppRouter } from "@/server/api/root";
import { config, trpc } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import { Provider as JotaiProvider } from "jotai";
import { SessionProvider } from "next-auth/react";
import { type ReactNode, useState } from "react";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <SessionProvider>
      <JotaiProvider>
        <TrpcProvider>
          <TooltipProvider>
            <NiceModal.Provider>{children}</NiceModal.Provider>
            <Toaster />
          </TooltipProvider>
        </TrpcProvider>
      </JotaiProvider>
    </SessionProvider>
  );
};

const TrpcProvider = ({ children }: { children?: ReactNode }) => {
  const [queryClient] = useState(() => new QueryClient({}));
  const [trpcClient] = useState(() => trpc.createClient(config()));

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </trpc.Provider>
  );
};

/**
 * This is a helper method to infer the output of a query resolver
 * @example type HelloOutput = inferQueryOutput<'hello'>
 */
export type RouterInputs = inferRouterInputs<AppRouter>;
export type RouterOutput = inferRouterOutputs<AppRouter>;
