import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ira Spa - Service Menu",
  description: "Choose the treatments that will make your day perfect",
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
