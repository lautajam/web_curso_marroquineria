"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { Ilustracion } from "./Ilustraciones";
import { Remache } from "./Taller";

import { estadoClase } from "@/lib/estado";
import { useProgreso } from "@/lib/progreso";

export function Programa() {
  const { curso, ruta, slug } = useCurso();
  const p = useProgreso();
  return (
    <div className="space-y-10 sm:space-y-14">
      {curso.unidades.map((u) => {
        const clases = curso.clases.filter((c) => c.unidad === u.n);
        const piezas = curso.proyectos.filter((x) => clases.some((c) => c.n === x.clase));
        return (
          <section key={u.n} aria-labelledby={`u${u.n}`} className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
            <div className="lg:sticky lg:top-4 lg:self-start">
              <div className="flex items-center gap-3">
                <Remache>{u.n}</Remache>
                <h2 id={`u${u.n}`}>{u.titulo}</h2>
              </div>
              <p className="mt-2 sm:mt-3 sm:text-xl">{u.resultado}</p>
              <p>Semanas {u.semanas}</p>
              {!!piezas.length && (
                <div className="tapete mt-3 flex max-w-52 gap-2 p-2 sm:max-w-sm sm:p-3">
                  {piezas.map((x) => (
                    <Link key={x.id} href={ruta(`/proyecto/${x.id}/`)} className="min-w-0 flex-1" aria-label={`Proyecto ${x.titulo}`}>
                      <Ilustracion curso={slug} id={x.id} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <ol className="relative space-y-3 before:absolute before:inset-y-6 before:left-[1.1rem] sm:before:left-[1.35rem] before:border-l-[3px] before:border-dashed before:border-cuero-texto">
              {clases.map((c) => {
                const estado = p ? estadoClase(p, c.n) : null;
                return (
                  <li key={c.n} className="relative max-w-none">
                    <Link href={ruta(`/clase/${c.n}/`)} className="group flex items-center gap-3 sm:gap-4">
                      <Remache className={estado === "hecha" ? "" : "border-[3px] border-cuero-texto bg-fondo text-tinta! shadow-none!"}>{c.n}</Remache>
                      <span className="flex-1 rounded-2xl border-2 border-linea bg-fondo p-3 sm:p-4 group-hover:border-cuero-texto group-hover:bg-cuero-claro">
                        <span className="block font-serif text-lg font-bold sm:text-xl">
                          <span className="sr-only">Clase {c.n}: </span>
                          {c.titulo}
                        </span>
                        <span className={`block ${estado === "en curso" ? "font-bold text-hilo" : ""}`}>{estado ?? " "}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
