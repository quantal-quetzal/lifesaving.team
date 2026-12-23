import { createFileRoute } from "@tanstack/react-router";
import { SignaturePublicPage } from "@/features/signatures/SignaturePublicPage";

export const Route = createFileRoute("/sign/$token")({
  component: SignatureRoute,
});

function SignatureRoute() {
  const { token } = Route.useParams();
  return <SignaturePublicPage token={token} />;
}
