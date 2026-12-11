import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pit Stop · Bowls faits maison",
  description: "Commande ton bowl à l’avance et retire-le sans attendre.",
  applicationName: "Pit Stop",
  // Réglages iOS pour l'installation « Sur l'écran d'accueil »
  appleWebApp: { capable: true, title: "Pit Stop", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#d81e48",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Header />
        {children}
      </body>
    </html>
  );
}
