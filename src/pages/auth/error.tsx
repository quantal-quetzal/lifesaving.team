import { useToast } from "@/client/components/shadcn/useToast";
import { H3 } from "@/client/components/typography/Typography";
import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const VerifyRequest = () => {
  const router = useRouter();
  const { error } = router.query;
  const { toast } = useToast();
  const [errorMessage, setErrorMessage] = useState(
    "Es scheint, dass ein Fehler aufgetreten ist. Möglicherweise handelt es sich um ein vorübergehendes Problem. Du kannst es später erneut versuchen. Wenn das Problem weiterhin besteht, wende Dich bitte an den Support. Wir entschuldigen uns für die Unannehmlichkeiten."
  );

  useEffect(() => {
    if (error) {
      let title = "Hoppla, etwas ist schiefgelaufen! 🤷";
      let description = undefined;

      switch (error) {
        case "Configuration":
          title = "Serverproblem! 🚫";
          description =
            "Es gibt ein Problem mit der Servereinstellung. Bitte versuchen Sie es später noch einmal oder wenden Sie sich an den Support.";
          break;
        case "AccessDenied":
          title = "Zugriff verweigert! 🚫";
          description =
            "Sie haben keine Berechtigung, auf diese Seite zuzugreifen. Bitte überprüfen Sie, ob Sie angemeldet sind.";
          break;
        case "Verification":
          title = "Bestätigungsproblem! 🚫";
          description =
            "Der Link zur Bestätigung ist abgelaufen oder wurde bereits verwendet. Bitte fordern Sie einen neuen Link an.";
          break;
        default:
          title = "Unerwarteter Fehler! 🚫";
          description =
            "Ein unerwartetes Problem ist aufgetreten. Bitte versuchen Sie es später noch einmal oder wenden Sie sich an den Support.";
      }

      toast({
        title,
        description,
      });

      setErrorMessage(description);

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
            <div className="flex flex-row gap-2 items-center">
              <H3>Da ist etwas schief gelaufen. 🤷‍♂️</H3>
            </div>
            <p className="text-muted-foreground text-sm">{errorMessage}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyRequest;
