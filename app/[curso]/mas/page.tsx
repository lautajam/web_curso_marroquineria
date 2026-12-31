import type { Metadata } from "next";
import Link from "next/link";
import { Portada, Remache } from "@/components/Taller";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Más" };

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
  const enlaces = [
    ...PROPIOS[slug].map(([h, t, x]) => [`/${slug}${h}`, t, x]),
    ...COMUNES.map(([h, t, x]) => [`/${slug}${h}`, t, x]),
    ["/ajustes/", "Ajustes", "Nombre, días, tema, sonido y copia del avance."],
  ];
  return (
    <>
      <Portada titulo="Más" />
      <ul className="contenedor grid gap-3 pt-5 sm:gap-4 sm:pt-8 md:grid-cols-2">
        {enlaces.map(([href, titulo, texto]) => (
          <li key={href} className="max-w-none">
            <Link href={href} className="panel flex h-full items-center gap-4 hover:brightness-95">
              <Remache />
              <span>
                <span className="block font-serif text-xl font-bold sm:text-2xl">{titulo}</span>
                <span className="block">{texto}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
