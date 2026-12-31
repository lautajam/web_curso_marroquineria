import type { Metadata } from "next";
import { MasTarjetas } from "@/components/MasTarjetas";
import { Portada } from "@/components/Taller";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Más" };

/** Un dibujo de línea por destino, para encontrarlo sin leer. */
const ICONOS: Record<string, string> = {
  "/kit/": "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  "/cuestionarios/": "M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.4M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  "/portfolio/": "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 9h.01",
  "/recursos/": "M12 6c-2-1.500-5-2-8-1.500v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500v-13c-3-.5-6 0-8 1.500zM12 6v13",
  "/seguridad/": "M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6zM9 12l2 2 4-4",
  "/ajustes/": "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  "/carta-de-colores/": "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z",
  "/tachas/": "M7 7h.01M12 7h.01M17 7h.01M7 12h.01M12 12h.01M17 12h.01M7 17h.01M12 17h.01M17 17h.01",
  "/fichas/": "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7",
  "/maquina/": "M3 19h18M5 19v-4h14v4M7 15V6h12v9M7 9H5M16 15v-3",
};

const PROPIOS = {
  cuero1: [],
  cuero2: [
    ["/carta-de-colores/", "Carta de colores", "Tus muestras de tintura, con foto."],
    ["/tachas/", "Diseñador de tachas", "Armá el patrón e imprimilo a escala."],
  ],
  cuero3: [
    ["/fichas/", "Fichas técnicas", "Piezas, medidas y minutos de cada modelo."],
    ["/maquina/", "Mi receta de máquina", "Pruebas de costura y el ajuste que te sirvió."],
  ],
};

const COMUNES = [
  ["/kit/", "Materiales", "Qué comprar, qué buscar en casa y cuánto falta."],
  ["/cuestionarios/", "Cuestionarios", "Tres preguntas por unidad."],
  ["/portfolio/", "Portfolio", "Tus piezas, sus puntajes y la constancia."],
  ["/recursos/", "Recursos", "Glosario, páginas, videos y cuadernillo."],
  ["/seguridad/", "Seguridad", "Las reglas del taller."],
];

export default async function Mas({ params }: Params) {
  const { slug } = await cursoDe(params);
  const accesos = [
    ...[...PROPIOS[slug], ...COMUNES].map(([h, titulo, texto]) => ({ href: `/${slug}${h}`, titulo, texto, icono: ICONOS[h] })),
    { href: "/ajustes/", titulo: "Ajustes", texto: "Nombre, días, tema, sonido y copia del avance.", icono: ICONOS["/ajustes/"] },
  ];
  return (
    <>
      <Portada titulo="Más">
        <p>Todo lo que acompaña a las clases.</p>
      </Portada>
      <MasTarjetas accesos={accesos} />
    </>
  );
}
