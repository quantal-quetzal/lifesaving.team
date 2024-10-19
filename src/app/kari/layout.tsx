import { Providers } from "../app/providers";

export default function KariLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Providers>{children}</Providers>;
}
