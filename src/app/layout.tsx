import "@/styles/globals.css";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lifesaving Team",
  description: "The software for managers in lifesaving sports",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
