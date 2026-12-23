import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  useConvexAuth,
  useMutation,
  useQuery,
  ConvexReactClient,
} from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import {
  useSendEmailMagicLink,
  useSignInWithEmailMagicLink,
} from "@convex-dev/auth/methods/email-magic-link/react";
import { api } from "../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import { Brand } from "@/components/brand/Brand";
import { SignaturePublicPage } from "@/features/signatures/SignaturePublicPage";

const ConvexWorkspaceData = lazy(() =>
  import("@/convex/ConvexWorkspaceData").then((module) => ({
    default: module.ConvexWorkspaceData,
  })),
);

export function AppRoot() {
  const url = import.meta.env.VITE_CONVEX_URL;
  const client = useMemo(
    () => (url ? new ConvexReactClient(url) : null),
    [url],
  );
  if (!client)
    return (
      <main className="grid min-h-screen place-items-center bg-paper p-6">
        <p>Convex ist nicht konfiguriert.</p>
      </main>
    );
  return (
    <ConvexAuthProvider
      client={client}
      api={{
        refreshSession: api.auth.refreshSession,
        signOut: api.auth.signOut,
        isAuthenticated: api.auth.isAuthenticated,
      }}
    >
      <ApplicationRoute />
      <Toaster position="bottom-right" />
    </ConvexAuthProvider>
  );
}

function ApplicationRoute() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const code = new URLSearchParams(window.location.search).get("code");
  const token = window.location.pathname.match(/^\/invite\/([a-f0-9]+)$/)?.[1];
  const signatureToken = window.location.pathname.match(
    /^\/sign\/([a-f0-9]{64})$/,
  )?.[1];
  if (signatureToken) return <SignaturePublicPage token={signatureToken} />;
  if (code) return <MagicLinkLanding code={code} />;
  if (isLoading)
    return <main className="min-h-screen bg-paper" aria-busy="true" />;
  if (!isAuthenticated) {
    if (token) sessionStorage.setItem("inviteReturnPath", `/invite/${token}`);
    return <SignInPage />;
  }
  return token ? (
    <AcceptInvitation token={token} />
  ) : (
    <Suspense
      fallback={<main className="min-h-screen bg-paper" aria-busy="true" />}
    >
      <ConvexWorkspaceData />
    </Suspense>
  );
}

function SignInPage() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { sendMagicLink, pending } = useSendEmailMagicLink(api.auth);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const result = await sendMagicLink({ email: email.trim() });
    if (result.success) setSentTo(email.trim());
    else
      setError(
        "Der Anmeldelink konnte nicht gesendet werden. Bitte versuche es erneut.",
      );
  }
  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex h-20 max-w-6xl items-center px-6 sm:px-10">
        <Brand />
      </header>
      <section className="mx-auto mt-12 w-full max-w-md px-6 sm:mt-20">
        <div className="rounded-xl border-2 border-ink bg-white p-6 shadow-[5px_5px_0_var(--color-ink)] sm:p-8">
          <h1 className="text-3xl font-black tracking-tight">Anmelden</h1>
          {sentTo ? (
            <div className="mt-6 space-y-4" role="status" aria-live="polite">
              <p>
                Der Anmeldelink wurde an <strong>{sentTo}</strong> gesendet.
              </p>
              <Button variant="outline" onClick={() => setSentTo(null)}>
                Andere Adresse verwenden
              </Button>
            </div>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={submit}>
              <label
                className="block space-y-2 text-sm font-bold"
                htmlFor="sign-in-email"
              >
                E-Mail-Adresse
                <Input
                  id="sign-in-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              {error && (
                <p className="text-sm font-semibold text-red-700" role="alert">
                  {error}
                </p>
              )}
              <Button className="w-full" disabled={pending}>
                {pending ? "Wird gesendet …" : "Anmeldelink senden"}
              </Button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

function MagicLinkLanding({ code }: { code: string }) {
  const state = useSignInWithEmailMagicLink(api.auth, { emailCode: code });
  useEffect(() => {
    if (state.status === "complete") {
      const returnPath = sessionStorage.getItem("inviteReturnPath");
      sessionStorage.removeItem("inviteReturnPath");
      window.location.replace(returnPath ?? "/");
    }
  }, [state.status]);
  return (
    <main className="grid min-h-screen place-items-center bg-paper px-6">
      <p aria-live="polite">
        {state.status === "error"
          ? "Der Anmeldelink ist ungültig oder abgelaufen."
          : "Anmeldung wird abgeschlossen …"}
      </p>
    </main>
  );
}

function AcceptInvitation({ token }: { token: string }) {
  const invitation = useQuery(api.organizations.invitationByToken, { token });
  const accept = useMutation(api.organizations.acceptInvitation);
  const [busy, setBusy] = useState(false);
  if (invitation === undefined)
    return <main className="min-h-screen bg-paper" aria-busy="true" />;
  if (!invitation)
    return (
      <main className="grid min-h-screen place-items-center bg-paper p-6">
        <section className="rounded-xl border-2 border-ink bg-white p-6">
          <h1 className="text-xl font-black">Einladung nicht verfügbar</h1>
          <p className="mt-2">
            Der Link ist ungültig, abgelaufen oder widerrufen.
          </p>
        </section>
      </main>
    );
  return (
    <main className="grid min-h-screen place-items-center bg-paper p-6">
      <section className="rounded-xl border-2 border-ink bg-white p-6">
        <h1 className="text-xl font-black">Einladung annehmen</h1>
        <p className="mt-2">Organisation: {invitation.organizationName}</p>
        <Button
          className="mt-5"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await accept({ token });
              window.location.replace("/");
            } catch {
              setBusy(false);
            }
          }}
        >
          {busy ? "Wird hinzugefügt …" : "Beitreten"}
        </Button>
      </section>
    </main>
  );
}
