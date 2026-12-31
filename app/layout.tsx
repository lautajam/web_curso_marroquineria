import "@/lib/validar";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Lora, Source_Sans_3 } from "next/font/google";
import { Arranque } from "@/components/Arranque";

const titulo = Lora({ variable: "--letra-titulo", subsets: ["latin"], weight: "700" });
const texto = Source_Sans_3({ variable: "--letra-texto", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Marroquinería", template: "%s · Marroquinería" },
  description: "Tres cursos de marroquinería: inicial, intermedio y avanzado.",
  robots: { index: false, follow: false },
  icons: { icon: "/icono.svg", apple: "/icono-192.png" },
};

export const viewport: Viewport = { themeColor: "#9c5a2e", width: "device-width", initialScale: 1 };

// Aplica el tema elegido antes de pintar, para que no parpadee.
const tema = `try{var t=JSON.parse(localStorage.getItem("cuero:v1")||"{}").tema;if(t==="claro"||t==="oscuro")document.documentElement.dataset.tema=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR" className={`${titulo.variable} ${texto.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: tema }} />
      </head>
      <body className="min-h-screen pb-20 md:pb-0 print:pb-0">
        <a href="#contenido" className="boton boton-lleno sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2">
          Ir al contenido
        </a>
        <Arranque />
        {children}
      </body>
    </html>
  );
}
