import { auth } from "@/auth";
import { IconButton } from "@/client/components/ui/Button";
import { env } from "@/env.mjs";
import { LogIn } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";

const LoginButton = async () => {
  const session = await auth();
  const isSignedIn = !!session;
  const signInHref = `/auth/signIn?callbackUrl=${env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + env.VERCEL_PROJECT_PRODUCTION_URL : env.NEXTAUTH_URL}/dashboard`;

  return (
    <Link href={isSignedIn ? "/dashboard" : signInHref}>
      <IconButton
        className="text-white"
        variant={"outline"}
        size={"sm"}
        icon={LogIn}
        title={isSignedIn ? "Go to your Dashboard" : "Sign in"}
      >
        {isSignedIn ? "Go to your Dashboard" : "Sign in"}
      </IconButton>
    </Link>
  );
};

/**
 * Got the idea from here: https://unbounce.com/landing-page-templates/minimalist/
 */
export const LandingFrame = async ({ children }: { children: ReactNode }) => {
  return (
    <div className="w-full">
      <div className="relative h-screen flex flex-row justify-center bg-gradient-to-br from-[#1689cd] to-[#9a2ecc] overflow-hidden">
        <div className="flex flex-col w-[64rem] z-10">
          <nav className="p-5 flex flex-row justify-between items-center">
            <ul className="flex flex-row">
              <li className="flex flex-row items-center gap-3 text-white font-bold">
                <Image
                  src="/logo_plain.svg"
                  alt="Logo Lifesaving Team"
                  height="35"
                  width="35"
                />
                Lifesaving Team
              </li>
            </ul>
            <LoginButton />
          </nav>
          <div className="h-16" />
          {children}
        </div>
        <div
          id="teal-design-element"
          className="absolute self-center translate-x-[60%] bg-gradient-to-b from-[#12e3ff] to-[#36CDED] rotate-[20deg] w-[500rem] h-[1000rem]"
        />
        <div
          id="orange-design-element"
          className="absolute self-center translate-x-[-65%] translate-y-[35%]  bg-gradient-to-b from-[#FF51EB] to-[#EDE342] rotate-[20deg] w-[200rem] h-[120rem]"
        />
        <Link
          className="absolute bottom-0 right-0 text-white text-sm p-5 z-30"
          href="/impressum"
        >
          Impressum
        </Link>
      </div>
    </div>
  );
};
