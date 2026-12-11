import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pit Stop · Bowls faits maison",
    short_name: "Pit Stop",
    description: "Commande ton bowl à l’avance et retire-le sans attendre.",
    start_url: "/",
    display: "standalone",
    background_color: "#f1f6e8",
    theme_color: "#d81e48",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
