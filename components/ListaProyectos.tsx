"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { Ilustracion } from "./Ilustraciones";

import { ultimoPuntaje } from "@/lib/estado";
import { useProgreso } from "@/lib/progreso";

export function ListaProyectos() {
  const { curso, ruta, slug } = useCurso();
  const p = useProgreso();
  return (
    <ol className="space-y-4 sm:space-y-6">
      {curso.proyectos.map((x, i) => {
        const nota = p ? ultimoPuntaje(p, x.id) : null;
        return (
          <li key={x.id} className="max-w-none">
            <Link href={ruta(`/proyecto/${x.id}/`)} className={`group flex items-center gap-3 sm:gap-8 ${i % 2 ? "sm:flex-row-reverse sm:text-right" : ""}`}>
              <span className="tapete block w-2/5 flex-none p-2 group-hover:border-cuero-texto sm:w-1/2 sm:p-4">
                <span className="mx-auto block max-w-xs">
                  <Ilustracion curso={slug} id={x.id} />
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-serif font-bold" style={{ fontSize: "clamp(1.25rem, 5vw, 2.5rem)", lineHeight: 1.15 }}>
                  {x.titulo}
                </span>
                <span className="block sm:text-xl">Cuero: {x.cuero}</span>
                <span className="block font-bold sm:min-h-7">{nota === null ? "" : `${nota} de 20`}</span>
                <span className="enlace mt-1 block sm:mt-3">Clase {x.clase}<span className="max-sm:hidden"> · Ver proyecto</span></span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
