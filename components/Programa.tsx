"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { Ilustracion } from "./Ilustraciones";

import { estadoClase } from "@/lib/estado";
import { useProgreso } from "@/lib/progreso";

/** Un bloque por unidad: encabezado, sus clases en una lista y al lado lo que se fabrica. */
export function Programa() {
  const { curso, ruta, slug } = useCurso();
  const p = useProgreso();
  return (
    <div className="space-y-6">
      {curso.unidades.map((u) => {
        const clases = curso.clases.filter((c) => c.unidad === u.n);
        const piezas = curso.proyectos.filter((x) => clases.some((c) => c.n === x.clase));
        const hechas = p ? clases.filter((c) => estadoClase(p, c.n) === "hecha").length : 0;
        return (
          <section key={u.n} aria-labelledby={`u${u.n}`} className="panel">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <div>
                <p className="text-sm font-bold text-cuero-texto">
                  Unidad {u.n} · Semanas {u.semanas}
                </p>
                <h2 id={`u${u.n}`}>{u.titulo}</h2>
                <p className="text-suave">{u.resultado}</p>
              </div>
              <p className="text-sm text-suave">
                {hechas} de {clases.length} clases
              </p>
            </div>

            <div className={`mt-4 grid gap-4 ${piezas.length ? "lg:grid-cols-[minmax(0,1fr)_18rem]" : ""}`}>
              <ol className="divide-y divide-linea overflow-hidden rounded-xl border border-linea">
                {clases.map((c) => {
                  const estado = p ? estadoClase(p, c.n) : null;
                  return (
                    <li key={c.n} className="max-w-none">
                      <Link href={ruta(`/clase/${c.n}/`)} className="flex min-h-14 items-center gap-3 px-3 py-2 hover:bg-papel focus-visible:-outline-offset-2">
                        <span
                          aria-hidden="true"
                          className={`grid h-8 w-8 flex-none place-items-center rounded-full border text-sm font-bold tabular-nums ${
                            estado === "hecha" ? "border-cuero bg-cuero text-sobre-cuero" : estado === "en curso" ? "border-cuero text-cuero-texto" : "border-linea-fuerte text-suave"
                          }`}
                        >
                          {c.n}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="sr-only">Clase {c.n}: </span>
                          {c.titulo}
                        </span>
                        {estado && estado !== "sin empezar" ? (
                          <span className="flex-none text-sm font-bold text-cuero-texto">{estado}</span>
                        ) : (
                          <span aria-hidden="true" className="flex-none text-suave">
                            →
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ol>

              {!!piezas.length && (
                <ul className="flex flex-col gap-3">
                  {piezas.map((x) => {
                    const sola = piezas.length === 1;
                    return (
                      <li key={x.id} className="max-w-none flex-1">
                        <Link
                          href={ruta(`/proyecto/${x.id}/`)}
                          className={`flex h-full items-center gap-3 rounded-xl bg-papel p-3 hover:outline-1 hover:outline-cuero ${sola ? "lg:flex-col lg:justify-center lg:text-center" : ""}`}
                        >
                          <span className={`block w-24 flex-none ${sola ? "lg:w-40" : ""}`}>
                            <Ilustracion curso={slug} id={x.id} />
                          </span>
                          <span className="min-w-0">
                            <span className="titulo-item block">{x.titulo}</span>
                            <span className="block text-sm text-suave">Proyecto de la clase {x.clase}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
