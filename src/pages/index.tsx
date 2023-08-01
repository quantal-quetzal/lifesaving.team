import { IconButton } from "@/client/components/shadcn/Button";
import { H1 } from "@/client/components/typography/Typography";
import { LogIn } from "lucide-react";
import { type NextPage } from "next";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/router";

const LogInButton = () => {
  const session = useSession();
  const router = useRouter();

  console.log(session.status);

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
const Home: NextPage = () => {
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
            <LogInButton />
          </nav>
          <div className="h-16" />
          <div className="p-5 flex flex-col md:grid grid-cols-2 items-center gap-8">
            <div className="text-white flex flex-col gap-5">
              <H1>
                <span className="text-white">
                  Manage your lifesaving team like never before
                </span>
              </H1>
              <p>
                See your athletes, manage their certificates, print their
                documents and track their performances, all in one place.
              </p>
            </div>
            <div className="">
              <Image
                className="-right-36"
                src="/macbook.png"
                alt="Macbook Air front with Lifesaving Team app showing on its screen"
                height="800"
                width="469"
              />
            </div>
          </div>
          <div className="h-16" />
        </div>
        <div
          id="teal-design-element"
          className="absolute self-center translate-x-[60%] bg-gradient-to-b from-[#12e3ff] to-[#36CDED] rotate-[20deg] w-[500rem] h-[1000rem]"
        />
        <div
          id="orange-design-element"
          className="absolute self-center translate-x-[-65%] translate-y-[35%]  bg-gradient-to-b from-[#FF51EB] to-[#EDE342] rotate-[20deg] w-[200rem] h-[120rem]"
        />
      </div>
    </div>
  );
};

export default Home;
