import { Providers } from "../app/providers";

export default function MeetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Providers>{children}</Providers>;
}
