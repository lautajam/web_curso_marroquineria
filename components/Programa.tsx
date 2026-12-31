"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { useState } from "react";

import { estadoClase, proximaClase } from "@/lib/estado";
import { useProgreso } from "@/lib/progreso";

/** Las unidades a un costado y, al lado, la elegida con sus clases. */
export function Programa() {
  const { curso, ruta } = useCurso();
  const p = useProgreso();
  const [elegida, setElegida] = useState<number | null>(null);

  // Sin elegir nada, se abre la unidad de la clase que toca (o la última, si ya están todas).
  const proxima = p ? proximaClase(curso, p) : null;
  const actual = elegida ?? (proxima ? curso.clases[proxima - 1].unidad : p ? curso.unidades.length : 1);

  return (
    <div className="grid gap-4 lg:min-h-[27.5rem] lg:grid-cols-[19rem_minmax(0,1fr)]">
      <nav aria-label="Unidades">
        <ul className="grid h-full grid-cols-4 gap-2 lg:flex lg:flex-col">
          {curso.unidades.map((x) => {
            const suyas = curso.clases.filter((c) => c.unidad === x.n);
            const hechas = p ? suyas.filter((c) => estadoClase(p, c.n) === "hecha").length : 0;
            const activa = x.n === actual;
            return (
              <li key={x.n} className="max-w-none lg:flex-1">
                <button
                  type="button"
                  aria-pressed={activa}
                  onClick={() => setElegida(x.n)}
                  className="flex h-full min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl border border-linea bg-superficie px-3 py-1.5 text-left hover:border-cuero aria-pressed:border-cuero aria-pressed:bg-cuero aria-pressed:text-sobre-cuero max-lg:flex-col max-lg:justify-center max-lg:gap-1 max-lg:px-1"
                >
                  <span className={`grid h-8 w-8 flex-none place-items-center rounded-lg text-sm font-bold ${activa ? "bg-superficie text-tinta" : hechas ? "bg-papel text-cuero-texto" : "bg-papel text-suave"}`}>
                    {x.n}
                  </span>
                  <span className="min-w-0 flex-1 leading-tight max-lg:flex-none">
                    <span className="block font-bold max-lg:sr-only">{x.titulo}</span>
                    <span className={`block text-sm ${activa ? "" : "text-suave"}`}>
                      {hechas} de {suyas.length}
                      <span className="max-lg:sr-only"> clases</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Todas ocupan el mismo lugar y solo se ve la elegida: así el alto no cambia al pasar de una a otra. */}
      <div className="grid">
        {curso.unidades.map((u) => {
          const clases = curso.clases.filter((c) => c.unidad === u.n);
          return (
          <section key={u.n} aria-labelledby={`unidad-${u.n}`} className={`panel flex flex-col gap-3 [grid-area:1/1] ${u.n === actual ? "" : "invisible max-lg:hidden"}`}>
            <div>
              <p className="text-sm font-bold text-cuero-texto">
                Unidad {u.n} · Semanas {u.semanas}
              </p>
              <h2 id={`unidad-${u.n}`}>{u.titulo}</h2>
              <p className="text-suave">{u.resultado}</p>
            </div>

            <ol className="flex flex-1 flex-col divide-y divide-linea border-y border-linea">
              {clases.map((c) => {
                const estado = p ? estadoClase(p, c.n) : null;
                const marca = estado === "hecha" ? "Hecha" : estado === "en curso" ? "En curso" : c.n === proxima ? "Te toca" : null;
                return (
                  <li key={c.n} className="flex max-w-none flex-1">
                    <Link href={ruta(`/clase/${c.n}/`)} className="flex w-full items-center gap-3 px-2 py-1.5 hover:bg-papel focus-visible:-outline-offset-2">
                      <span
                        aria-hidden="true"
                        className={`grid h-9 w-9 flex-none place-items-center rounded-full border font-bold tabular-nums ${
                          estado === "hecha" ? "border-cuero bg-cuero text-sobre-cuero" : marca ? "border-2 border-cuero text-cuero-texto" : "border-linea-fuerte text-suave"
                        }`}
                      >
                        {c.n}
                      </span>
                      <span className="min-w-0 flex-1 leading-snug">
                        <span className="sr-only">Clase {c.n}: </span>
                        <span className="block font-bold">{c.titulo}</span>
                        <span className="block text-sm text-suave">{c.objetivo}</span>
                      </span>
                      {marca ? (
                        <span className="flex-none text-sm font-bold text-cuero-texto">{marca}</span>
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
          </section>
          );
        })}
      </div>
    </div>
  );
}
