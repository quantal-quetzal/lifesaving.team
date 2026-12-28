import {
  useSignInWithEmailPassword,
  useStartPasswordRecovery,
  useCompletePasswordRecovery,
} from "@convex-dev/auth/methods/email-password/react";
import { ContentPanel } from "@/components/layout/page-layout";
import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  useSendEmailMagicLink,
  useSignInWithEmailMagicLink,
} from "@convex-dev/auth/methods/email-magic-link/react";
import { api } from "../../../convex/_generated/api";
import { Brand } from "@/components/brand/Brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function finishLogin() {
  const path = sessionStorage.getItem("workspaceReturnPath");
  sessionStorage.removeItem("workspaceReturnPath");
  let target = "/";
  try {
    const url = new URL(path || "/", location.origin);
    if (url.origin === location.origin) target = url.href;
  } catch {
    /* Fall back to the workspace. */
  }
  window.location.replace(target);
}

type Mode = "link" | "password" | "reset";
const mailApi = !import.meta.env.DEV
  ? api.auth
  : window.location.hostname === "localhost"
    ? {
        sendEmailMagicLink: api.auth.sendLocalMagicLink,
        startPasswordRecovery: api.auth.startLocalRecovery,
      }
    : {
        sendEmailMagicLink: api.auth.sendLanMagicLink,
        startPasswordRecovery: api.auth.startLanRecovery,
      };
export function SignInPage() {
  const [mode, setMode] = useState<Mode>("link");
  const login = useSignInWithEmailPassword(api.auth);
  const reset = useStartPasswordRecovery(mailApi);
  function switchMode(next: Mode) {
    setError(null);
    setSentTo(null);
    setMode(next);
  }

  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { sendMagicLink, pending: sending } = useSendEmailMagicLink(mailApi);
  const pending = sending || login.pending || reset.pending;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (pending) return;
    if (mode === "password") {
      const result = await login.signIn({
        email: email.trim(),
        password: String(new FormData(event.currentTarget).get("password")),
      });
      if (result.status === "complete") finishLogin();
      else
        setError(
          "Anmeldung fehlgeschlagen. Prüfe E-Mail und Passwort oder nutze den Anmeldelink.",
        );
      return;
    }
    if (mode === "reset") {
      const result = await reset.startPasswordRecovery({ email: email.trim() });
      if (result.success || result.userError.error === "EMAIL_NOT_FOUND")
        setSentTo(email.trim());
      else setError("Bitte versuche es später erneut.");
      return;
    }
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
        <ContentPanel className="sm:p-8">
          <h1 className="text-3xl font-black tracking-tight">
            {mode === "reset" ? "Passwort setzen" : "Anmelden"}
          </h1>
          {sentTo ? (
            <div className="mt-6 space-y-4" role="status" aria-live="polite">
              <p>
                {mode === "reset"
                  ? "Wenn für diese Adresse ein Konto besteht, erhältst du einen Link zum Setzen des Passworts. Er gilt zehn Minuten."
                  : "Dein Anmeldelink ist eine Stunde gültig."}{" "}
                Öffne den Link aus der E-Mail an{" "}
                <strong className="break-all">{sentTo}</strong> in diesem
                Browser.
              </p>
              <Button variant="outline" onClick={() => setSentTo(null)}>
                Zurück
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
              {mode === "password" && (
                <label className="block space-y-2 text-sm font-bold">
                  Passwort
                  <Input
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                  />
                </label>
              )}
              {mode === "reset" && (
                <p className="text-sm text-ink-soft">
                  Für ein bestehendes Konto kannst du hier ein Passwort
                  festlegen oder zurücksetzen. Neu dabei? Nutze zuerst den
                  Anmeldelink.
                </p>
              )}
              {error && (
                <p className="text-sm font-semibold text-red-700" role="alert">
                  {error}
                </p>
              )}
              <Button className="w-full" disabled={pending}>
                {pending
                  ? "Bitte warten …"
                  : mode === "password"
                    ? "Anmelden"
                    : mode === "reset"
                      ? "Passwortlink senden"
                      : "Anmeldelink senden"}
              </Button>
              <Button
                type="button"
                disabled={pending}
                className="w-full"
                variant="outline"
                onClick={() =>
                  switchMode(mode === "link" ? "password" : "link")
                }
              >
                {mode === "link"
                  ? "Mit Passwort anmelden"
                  : "Mit Anmeldelink anmelden"}
              </Button>
              {mode === "password" && (
                <Button
                  type="button"
                  className="w-full"
                  variant="ghost"
                  disabled={pending}
                  onClick={() => switchMode("reset")}
                >
                  Passwort setzen oder vergessen?
                </Button>
              )}
            </form>
          )}
        </ContentPanel>
      </section>
    </main>
  );
}

export function MagicLinkLanding({ code }: { code: string }) {
  const state = useSignInWithEmailMagicLink(api.auth, { emailCode: code });
  useEffect(() => {
    if (state.status === "complete") {
      finishLogin();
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

export function AcceptInvitation({ token }: { token: string }) {
  const invitation = useQuery(api.organizations.invitationByToken, { token });
  const accept = useMutation(api.organizations.acceptInvitation);
  const [busy, setBusy] = useState(false);
  if (invitation === undefined)
    return <main className="min-h-screen bg-paper" aria-busy="true" />;
  if (!invitation)
    return (
      <main className="grid min-h-screen place-items-center bg-paper p-6">
        <ContentPanel>
          <h1 className="text-xl font-black">Einladung nicht verfügbar</h1>
          <p className="mt-2">
            Der Link ist ungültig, abgelaufen oder widerrufen.
          </p>
        </ContentPanel>
      </main>
    );
  return (
    <main className="grid min-h-screen place-items-center bg-paper p-6">
      <ContentPanel>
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
      </ContentPanel>
    </main>
  );
}

export function PasswordLanding({ code }: { code: string }) {
  const state = useCompletePasswordRecovery(api.auth, { emailCode: code });
  const [error, setError] = useState("");
  useEffect(() => {
    if (state.status === "complete") finishLogin();
  }, [state.status]);
  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-5">
      <ContentPanel className="w-full max-w-md space-y-5 sm:p-8">
        <Brand />
        <h1 className="text-2xl font-black">Passwort setzen</h1>
        {state.status === "ready" ? (
          <form
            className="space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const newPassword = String(form.get("password"));
              if (newPassword !== form.get("confirm"))
                return setError("Die Passwörter stimmen nicht überein.");
              setError("");
              const result = await state.completePasswordRecovery({
                newPassword,
              });
              if (result.status !== "complete")
                setError(
                  "Passwort konnte nicht gespeichert werden. Prüfe die Länge oder fordere einen neuen Link an.",
                );
            }}
          >
            <label className="block text-sm font-bold">
              Neues Passwort (mindestens 10 Zeichen)
              <Input
                type="password"
                name="password"
                autoComplete="new-password"
                minLength={10}
                required
              />
            </label>
            <label className="block text-sm font-bold">
              Passwort wiederholen
              <Input
                type="password"
                name="confirm"
                autoComplete="new-password"
                required
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <Button disabled={state.pending} className="w-full">
              Speichern und anmelden
            </Button>
          </form>
        ) : state.status === "error" ? (
          <>
            <p role="alert">
              Der Link ist abgelaufen, ungültig oder wurde in einem anderen
              Browser angefordert.
            </p>
            <a className="underline" href="/login">
              Zur Anmeldung
            </a>
          </>
        ) : (
          <p role="status">Bitte warten …</p>
        )}
      </ContentPanel>
    </main>
  );
}
