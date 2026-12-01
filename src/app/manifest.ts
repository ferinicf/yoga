import type { MetadataRoute } from "next";

// Se genera una sola vez al compilar; `output: "export"` (app de iOS/Android) lo exige explícito.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Marea",
    short_name: "Marea",
    description: "Reserva tus clases y administra tu estudio.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f3ec",
    theme_color: "#0d6b67",
    icons: [
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
