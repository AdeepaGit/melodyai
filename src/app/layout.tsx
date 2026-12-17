
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MelodyAI | AI Songwriting Studio",
  description:
    "Create original song lyrics and AI-powered music prompts with MelodyAI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
