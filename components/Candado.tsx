"use client";

import Link from "next/link";
import { useCurso } from "@/lib/contexto";
import { CURSOS, minimo, NIVEL, type Slug } from "@/lib/curso";
import { numeroPromedio, pendientesDe, resumenCurso } from "@/lib/estado";
import { useProgreso, type Progreso } from "@/lib/progreso";
import { Portada } from "./Taller";

/** El avance de los tres cursos, o null hasta que se lea del navegador. */
export function useAvances(): Record<Slug, Progreso> | null {
  const cuero1 = useProgreso("cuero1");
  const cuero2 = useProgreso("cuero2");
  const cuero3 = useProgreso("cuero3");
  return cuero1 && cuero2 && cuero3 ? { cuero1, cuero2, cuero3 } : null;
}

/** Lo que falta para aprobar un curso: se actualiza solo con cada clase y cada puntaje. */
export function Falta({ slug, p }: { slug: Slug; p: Progreso }) {
  const curso = CURSOS[slug];
  const r = resumenCurso(curso, p);
  const filas = [
    { nombre: "Clases", hecho: r.clases, total: curso.clases.length },
    { nombre: "Proyectos puntuados", hecho: r.puntuados, total: curso.proyectos.length },
  ];
  return (
    <ul className="space-y-3">
      {filas.map((f) => (
        <li key={f.nombre} className="max-w-none">
          <div className="flex items-baseline justify-between gap-3">
            <span>
              {f.nombre}: {f.hecho} de {f.total}
            </span>
            {f.hecho === f.total && <span className="text-sm font-bold text-cuero-texto">Listo</span>}
          </div>
          <progress className="mt-1 block h-1.5 w-full" max={f.total} value={f.hecho} aria-label={f.nombre} />
        </li>
      ))}
      <li className="max-w-none">
        <p>Promedio: {numeroPromedio(r.promedio)} de 20</p>
        {/* La raya marca desde dónde se aprueba. */}
        <div className="relative mt-1 pb-6">
          <progress className="block h-1.5 w-full" max={20} value={r.promedio} aria-label={`Promedio; se aprueba con ${minimo(curso)} de 20`} />
          <span className="absolute -top-1 flex -translate-x-1/2 flex-col items-center" style={{ left: `${(minimo(curso) / 20) * 100}%` }}>
            <span aria-hidden="true" className="h-3.5 w-0.5 rounded-full bg-tinta" />
            <span className="mt-0.5 text-sm font-bold text-cuero-texto">Aprobado</span>
          </span>
        </div>
      </li>
    </ul>
  );
}

/** El curso 2 se abre al aprobar el 1; el 3, al aprobar el 1 y el 2. */
export function Candado({ children }: { children: React.ReactNode }) {
  const { slug, curso } = useCurso();
  const avances = useAvances();
  if (slug === "cuero1") return children;
  if (!avances) return <p className="contenedor min-h-screen pt-6">Revisando tu avance…</p>;
  const pendientes = pendientesDe(slug, avances);
  const previo = pendientes[0];
  if (!previo) return children;
  return (
    <>
      <Portada angosta titulo={curso.titulo}>
        <p>Curso cerrado</p>
      </Portada>
      <div className="contenedor max-w-3xl space-y-5 pt-8">
        <p className="text-xl">
          El nivel {NIVEL[slug].toLowerCase()} se abre cuando aprobás {pendientes.map((s) => CURSOS[s].titulo).join(" y ")}.
        </p>
        {pendientes.map((s) => (
          <div key={s} className="panel">
            <h2>Para aprobar {CURSOS[s].titulo}</h2>
            <Falta slug={s} p={avances[s]} />
          </div>
        ))}
        <div className="flex flex-wrap gap-3">
          <Link className="boton boton-lleno" href={`/${previo}/`}>
            Seguir con el {NIVEL[previo].toLowerCase()}
          </Link>
          <Link className="boton" href="/">
            Ir al inicio
          </Link>
        </div>
      </div>
    </>
  );
}
