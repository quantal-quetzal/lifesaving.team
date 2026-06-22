import { H3 } from "@/client/components/typography/Typography";
import { Button } from "@/client/components/ui/Button";
import { Input } from "@/client/components/ui/Input";
import { useToast } from "@/client/components/ui/useToast";
import { auth } from "@/auth";
import { GetServerSidePropsContext } from "next";
import { signIn } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const SignIn = () => {
  const router = useRouter();
  const { logout, error, callbackUrl: passedCallbackUrl } = router.query;
  const { toast } = useToast();
  const [email, setEmail] = useState("");

  const callbackUrl =
    !!passedCallbackUrl && typeof passedCallbackUrl === "string"
      ? passedCallbackUrl
      : "/dashboard";

  useEffect(() => {
    if (logout) {
      toast({
        title: "Erfolgreich ausgeloggt.",
        description: "Bis zum nächsten Mal. 👋",
      });
      const newQuery = { ...router.query };
      delete newQuery.logout;
      router.replace({
        pathname: router.pathname,
        query: newQuery,
      });
    }
  }, [logout, toast]);

  useEffect(() => {
    if (error) {
      let title = "Hoppla, etwas ist schiefgelaufen! 🤷";
      let description = undefined;

      switch (error) {
        case "OAuthSignin":
        case "OAuthCallback":
          title = "Anmeldeprobleme! 🚫";
          description =
            "Es gab Schwierigkeiten bei der Anmeldung. Bitte versuchen Sie es später noch einmal.";
          break;
        case "OAuthCreateAccount":
        case "EmailCreateAccount":
          title = "Konto konnte nicht erstellt werden! 🚫";
          description =
            "Leider konnten wir Ihr Konto nicht erstellen. Bitte versuchen Sie es erneut.";
          break;
        case "Callback":
        case "OAuthAccountNotLinked":
          title = "Verknüpfungsproblem! 🚫";
          description =
            "Es gab ein Problem beim Verknüpfen Ihres Kontos. Bitte wenden Sie sich an den Support.";
          break;
        case "EmailSignin":
          title = "E-Mail-Problem! 📧";
          description =
            "Wir konnten die Bestätigungs-E-Mail nicht senden. Bitte überprüfen Sie Ihre E-Mail-Adresse.";
          break;
        case "CredentialsSignin":
          title = "Anmeldeproblem! 🚫";
          description =
            "Ihr Benutzername oder Passwort ist nicht korrekt. Bitte überprüfen Sie diese und versuchen Sie es erneut.";
          break;
        case "SessionRequired":
          title = "Anmeldung erforderlich! 🔒";
          description =
            "Sie müssen angemeldet sein, um diese Seite zu sehen. Bitte melden Sie sich an.";
          break;
        default:
          description =
            "Ein unerwartetes Problem ist aufgetreten. Bitte versuchen Sie es später noch einmal oder wenden Sie sich an den Support.";
      }

      toast({
        title,
        description,
      });

      const newQuery = { ...router.query };
      delete newQuery.error;
      router.replace({
        pathname: router.pathname,
        query: newQuery,
      });
    }
  }, [error, toast]);

  return (
    <div className="bg-muted  w-full h-screen flex items-center justify-center">
      <div className="flex flex-row w-full h-full max-w-[1024px] max-h-[800px] md:rounded-2xl overflow-hidden shadow-lg">
        <div
          id="left"
          className="flex-1 w-full h-full hidden md:block bg-gradient-to-br from-[#1689cd] to-[#9a2ecc] p-5" //bg-[#381c67]"
        >
          <div className="flex flex-row items-center gap-3 text-white font-bold">
            <Image
              src="/logo_plain.svg"
              alt="Logo Lifesaving Team"
              height="35"
              width="35"
            />
            Lifesaving Team
          </div>
        </div>
        <div
          id="right"
          className="flex-1 flex items-center justify-center bg-white"
        >
          <div className="w-full h-full flex flex-col gap-4 items-center justify-center p-5 text-center max-w-[400px]">
            <H3>Lifesaving Team - Log In</H3>
            <p className="text-muted-foreground text-sm">
              Schön dass Du hier bist!
            </p>
            <form
              className="w-full flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                signIn("nodemailer", { email, redirectTo: callbackUrl });
              }}
            >
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
              />
              <Button
                type="submit"
                className="flex flex-row gap-2 items-center justify-center w-full font-semibold"
              >
                Log in per E-Mail
              </Button>
            </form>
            <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border border-t"></span>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Oder melde Dich so an
                </span>
              </div>
            </div>
            <Button
              onClick={() => signIn("github", { redirectTo: callbackUrl })}
              variant={"outline"}
              className="flex flex-row gap-2 items-center justify-center w-full font-semibold"
            >
              <Image
                src="/providers/github.svg"
                alt="Github Logo"
                width="15"
                height="15"
              />
              Github
            </Button>
            <Button
              onClick={() => signIn("google", { redirectTo: callbackUrl })}
              variant={"outline"}
              className="flex flex-row gap-2 items-center justify-center w-full font-semibold"
            >
              <Image
                src="/providers/google.svg"
                alt="Google Logo"
                width="15"
                height="15"
              />
              Google
            </Button>
            <p className="text-muted-foreground text-sm">
              Mit der Anmeldung stimmst Du unseren Nutzungsbedingungen und
              Datenschutzrichtlinien zu.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const getServerSideProps = async (
  context: GetServerSidePropsContext,
) => {
  const session = await auth(context);

  if (session) {
    return {
      redirect: {
        destination: "/dashboard",
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
};

export default SignIn;
