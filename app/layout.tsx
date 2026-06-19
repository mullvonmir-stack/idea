import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reverse Scheduler – Dein Lernplan",
  description:
    "Minimalistischer Reverse-Scheduler fuer Studierende. Berechne deinen Lernplan rueckwaerts vom Klausurdatum – lokal, offline und ohne externe APIs.",
};

export const viewport: Viewport = {
  themeColor: "#FDFBF7",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className="min-h-screen bg-cream font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
