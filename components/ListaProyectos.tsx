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
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {curso.proyectos.map((x) => {
        const nota = p ? ultimoPuntaje(p, x.id) : null;
        return (
          <li key={x.id} className="max-w-none">
            <Link href={ruta(`/proyecto/${x.id}/`)} className="group flex h-full items-center gap-3 rounded-xl border border-linea bg-superficie p-3 hover:border-cuero sm:flex-col sm:items-stretch">
              <span className="tapete block w-2/5 flex-none p-2 sm:w-full sm:p-4">
                <span className="mx-auto block max-w-56">
                  <Ilustracion curso={slug} id={x.id} />
                </span>
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="titulo-item block">{x.titulo}</span>
                <span className="block text-sm text-suave">Cuero: {x.cuero}</span>
                <span className="block font-bold">{nota === null ? "" : `${nota} de 20`}</span>
                <span className="enlace mt-auto block pt-2">Clase {x.clase}<span className="max-sm:hidden"> · Ver proyecto</span></span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
