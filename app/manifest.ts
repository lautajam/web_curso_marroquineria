import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Marroquinería",
    short_name: "Cuero",
    description: "Tres cursos de marroquinería: inicial, intermedio y avanzado.",
    lang: "es-AR",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#9c5a2e",
    icons: [
      { src: "/icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
