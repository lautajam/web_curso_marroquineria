import type { Metadata } from "next";
import { Portada } from "@/components/Taller";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Seguridad" };

export default async function Pagina({ params }: Params) {
  const { curso } = await cursoDe(params);
  const nueve = curso.seguridad.length > 8;
  return (
    <>
      <Portada titulo="Seguridad">
        <p>Las {curso.seguridad.length} reglas del taller.</p>
      </Portada>
      {/* Ocho reglas van en cuatro columnas; nueve, en tres. */}
      <ol className={`contenedor grid gap-3 pt-4 sm:grid-cols-2 lg:h-[28rem] lg:grid-rows-[repeat(var(--filas),minmax(0,1fr))] ${nueve ? "lg:grid-cols-3" : "lg:grid-cols-4"}`} style={{ "--filas": Math.ceil(curso.seguridad.length / (nueve ? 3 : 4)) } as React.CSSProperties}>
        {curso.seguridad.map((r, i) => (
          <li key={r} className={`panel flex max-w-none flex-col justify-between gap-2 border-t-4! border-t-cuero! ${nueve ? "py-2! text-sm" : ""}`}>
            <span aria-hidden="true" className={`font-serif font-bold text-cuero-texto ${nueve ? "text-2xl" : "text-5xl"}`}>
              {i + 1}
            </span>
            <span>{r}</span>
          </li>
        ))}
      </ol>
    </>
  );
}
