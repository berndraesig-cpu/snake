import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snake Arena",
  description: "Snake mit Supabase-Highscores"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
