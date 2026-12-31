"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { useState } from "react";
import { Ilustracion } from "./Ilustraciones";

import { proximaClase, ultimoPuntaje } from "@/lib/estado";
import { useProgreso } from "@/lib/progreso";

/** Los proyectos a un costado y, al lado, el elegido en grande. */
export function ListaProyectos() {
  const { curso, ruta, slug } = useCurso();
  const p = useProgreso();
  const [elegido, setElegido] = useState<string | null>(null);

  // Sin elegir nada, se abre el proyecto que viene (o el último, si ya están todas las clases).
  const proxima = p ? proximaClase(curso, p) : null;
  const siguiente = proxima ? curso.proyectos.find((x) => x.clase >= proxima) : p ? undefined : curso.proyectos[0];
  const actual = elegido ?? (siguiente ?? curso.proyectos[curso.proyectos.length - 1]).id;

  return (
    <div className="grid gap-4 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <nav aria-label="Elegir proyecto">
        <ul className="grid h-full grid-cols-4 gap-2 lg:flex lg:flex-col">
          {curso.proyectos.map((x) => {
            const nota = p ? ultimoPuntaje(p, x.id) : null;
            const activo = x.id === actual;
            return (
              <li key={x.id} className="max-w-none lg:flex-1">
                <button
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setElegido(x.id)}
                  className="flex h-full min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl border border-linea bg-superficie px-2 py-1 text-left hover:border-cuero aria-pressed:border-cuero aria-pressed:bg-cuero aria-pressed:text-sobre-cuero max-lg:justify-center"
                >
                  <span className="tapete block w-14 flex-none p-0.5">
                    <Ilustracion curso={slug} id={x.id} />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight max-lg:sr-only">
                    <span className="block font-bold">{x.titulo}</span>
                    <span className={`block text-sm ${activo ? "" : "text-suave"}`}>
                      Clase {x.clase}
                      {nota !== null && ` · ${nota} de 20`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Todos ocupan el mismo lugar y solo se ve el elegido: así el alto no cambia al pasar de uno a otro. */}
      <div className="grid">
        {curso.proyectos.map((x) => {
          const nota = p ? ultimoPuntaje(p, x.id) : null;
          return (
            <section
              key={x.id}
              aria-labelledby={`proy-${x.id}`}
              className={`panel grid items-center gap-5 [grid-area:1/1] md:grid-cols-2 ${x.id === actual ? "" : "invisible max-lg:hidden"}`}
            >
              <div className="tapete grid h-full place-items-center p-4">
                <div className="w-full max-w-80">
                  <Ilustracion curso={slug} id={x.id} />
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-cuero-texto">Proyecto de la clase {x.clase}</p>
                <h2 id={`proy-${x.id}`}>{x.titulo}</h2>
                <p className="mt-1 text-suave">{curso.clases[x.clase - 1].objetivo}</p>
                <dl className="mt-4 divide-y divide-linea border-y border-linea">
                  <div className="py-2">
                    <dt className="text-sm text-suave">Cuero</dt>
                    <dd className="font-bold">{x.cuero}</dd>
                  </div>
                  {x.molde && (
                    <div className="py-2">
                      <dt className="text-sm text-suave">Molde</dt>
                      <dd className="font-bold">
                        {x.molde.titulo}, de {x.molde.autor}
                      </dd>
                    </div>
                  )}
                  <div className="py-2">
                    <dt className="text-sm text-suave">Puntaje</dt>
                    <dd className="font-bold">{nota === null ? "Sin puntuar" : `${nota} de 20`}</dd>
                  </div>
                </dl>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link className="boton boton-lleno" href={ruta(`/proyecto/${x.id}/`)}>
                    Ver proyecto
                  </Link>
                  <Link className="boton" href={ruta(`/clase/${x.clase}/`)}>
                    Ir a la clase {x.clase}
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
