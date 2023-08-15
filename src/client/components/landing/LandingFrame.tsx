import { IconButton } from "@/client/components/shadcn/Button";
import { LogIn } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { ReactNode } from "react";

const LogInButton = () => {
  const session = useSession();
  const router = useRouter();

  return (
    <IconButton
      className="text-white"
      variant={"outline"}
      size={"sm"}
      icon={LogIn}
      onClick={() => {
        if (session.status === "authenticated") {
          router.push("/dashboard");
        } else {
          signIn(undefined, { callbackUrl: "/dashboard" });
        }
      }}
      title={
        session.status === "authenticated" ? "Go to your Dashboard" : "Sign in"
      }
    >
      {session.status === "authenticated" ? "Go to your Dashboard" : "Sign in"}
    </IconButton>
  );
};

/**
 * Got the idea from here: https://unbounce.com/landing-page-templates/minimalist/
 */
export const LandingFrame = ({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) => {
  return (
    <div className="w-full">
      <Head>
        <title>Lifesaving Team - {title}</title>
      </Head>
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
            <LogInButton />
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
