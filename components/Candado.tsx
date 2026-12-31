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

/** Lo que falta para aprobar un curso. */
export function Falta({ slug, p }: { slug: Slug; p: Progreso }) {
  const curso = CURSOS[slug];
  const r = resumenCurso(curso, p);
  const clases = curso.clases.length - r.clases;
  const proyectos = curso.proyectos.length - r.puntuados;
  return (
    <ul className="list-disc pl-6">
      {clases > 0 && <li>{clases === 1 ? "Falta 1 clase" : `Faltan ${clases} clases`}</li>}
      {proyectos > 0 && <li>{proyectos === 1 ? "Falta puntuar 1 proyecto" : `Faltan puntuar ${proyectos} proyectos`}</li>}
      <li>
        Promedio mínimo {minimo(curso)}
        {r.puntuados > 0 && ` (vas ${numeroPromedio(r.promedio)})`}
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
      <Portada titulo={curso.titulo}>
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
