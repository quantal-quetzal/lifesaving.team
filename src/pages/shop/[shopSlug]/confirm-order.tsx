import { H3 } from "@/client/components/typography/Typography";
import { useShopPathname } from "@/client/hooks/useShopPathname";
import { api } from "@/utils/api";
import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const ConfirmationPage = () => {
  const shopPathname = useShopPathname();
  const router = useRouter();
  const token = router.query.token;

  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const { mutateAsync: confirmOrder, isLoading } =
    api.shop.confirmOrder.useMutation();

  useEffect(() => {
    const func = async () => {
      try {
        const valid = await confirmOrder({ token });
        setTokenValid(valid);
      } catch (error) {
        setTokenValid(false);
      }
    };
    if (token) {
      func();
    } else {
      setTokenValid(false);
    }
  }, [token]);

  return (
    <div className="bg-muted w-full h-screen flex items-center justify-center">
      <div className="flex flex-row w-full h-full max-w-[1024px] max-h-[800px] md:rounded-2xl overflow-hidden shadow-lg">
        <div
          id="left"
          className="flex-1 w-full h-full hidden md:block bg-gradient-to-br from-[#1689cd] to-[#9a2ecc] p-5"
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
            {tokenValid === null || isLoading ? (
              <H3>Bitte warten...</H3>
            ) : tokenValid ? (
              <>
                <div className="flex flex-row gap-2 items-center">
                  <H3>Bestellung bestätigt!</H3>
                  <span className="text-3xl animate-bounce">🎉</span>
                </div>
                <p className="text-muted-foreground text-sm">
                  Deine Bestellung wurde erfolgreich bestätigt. Vielen Dank für
                  deinen Einkauf!
                </p>
                <p className="text-muted-foreground text-sm">
                  Melde dich gerne bei
                  <a
                    className="underline"
                    href="mailto:support@neuenkirchen.dlrg.de"
                  >
                    support@neuenkirchen.dlrg.de
                  </a>{" "}
                  wenn du Fragen zur Bestellung oder zum Prozess hast.
                </p>
                <p className="text-muted-foreground text-sm">
                  Du kannst diese Seite jetzt schließen oder
                  <br />
                  <a className="underline" href={shopPathname}>
                    zurück zum Shop
                  </a>
                </p>
              </>
            ) : (
              <>
                <H3>Ungültiger Bestätigungslink</H3>
                <p className="text-muted-foreground text-sm">
                  Der Bestätigungslink ist entweder abgelaufen oder ungültig.
                  Bitte überprüfe deinen Link oder kontaktiere{" "}
                  <a
                    className="underline"
                    href="mailto:support@neuenkirchen.dlrg.de"
                  >
                    support@neuenkirchen.dlrg.de
                  </a>
                  .
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPage;
