import { useToast } from "@/client/components/shadcn/useToast";
import { H3 } from "@/client/components/typography/Typography";
import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const VerifyRequest = () => {
  const router = useRouter();
  const { logout, callbackUrl: passedCallbackUrl } = router.query;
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
              <H3>Überprüfe deine E-Mails</H3>
              <Image
                src="/QHTn.gif"
                alt="mail received animation gif"
                width={45}
                height={45}
              />
            </div>
            <p className="text-muted-foreground text-sm">
              Wir haben Dir einen Log-in-Link geschickt, den Du benutzen kannst
              um dich hier anzumelden.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyRequest;
