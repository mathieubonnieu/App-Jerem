import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mon Bowl · Repas faits maison",
  description: "Commande ton bowl à l’avance et retire-le sans attendre.",
  applicationName: "Mon Bowl",
  // Réglages iOS pour l'installation « Sur l'écran d'accueil »
  appleWebApp: { capable: true, title: "Mon Bowl", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#ea580c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-neutral-50 text-neutral-900">
        <Header />
        {children}
      </body>
    </html>
  );
}
