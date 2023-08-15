import { LandingFrame } from "@/client/components/landing/LandingFrame";
import { IconButton } from "@/client/components/shadcn/Button";
import { H1 } from "@/client/components/typography/Typography";
import { LogIn } from "lucide-react";
import { type NextPage } from "next";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";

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
const Home: NextPage = () => {
  return (
    <LandingFrame title="Impressum">
      <div className="p-5">
        <H1 className="text-white">Impressum</H1>
        <div className="mt-2 text-white">
          <p className="mb-1">Verantwortlich für diese Platform:</p>
          <p>Felix Gehring IT</p>
          <p>Schweringhook 18</p>
          <p>48607 Ochtrup</p>
          <a className="underline" href="mailto:felix@lifesaving.team">
            felix@lifesaving.team
          </a>
        </div>
      </div>
    </LandingFrame>
  );
};

export default Home;
