"use client";

import Link from "next/link";
import { useAvances } from "./Candado";
import { QueFalta } from "./QueFalta";
import { Ilustracion } from "./Ilustraciones";
import { CURSOS, NIVEL, SLUGS, type Slug } from "@/lib/curso";
import { bloqueadoPor, empezo, estadoClase, pendientesDe, proximaClase, resumenCurso } from "@/lib/estado";
import type { Progreso } from "@/lib/progreso";

const PORTADA: Record<Slug, string> = { cuero1: "P5", cuero2: "P6", cuero3: "P5" };

/** El curso abierto más alto que falta aprobar. */
function actual(avances: Record<Slug, Progreso>): Slug {
  return SLUGS.find((s) => !resumenCurso(CURSOS[s], avances[s]).aprobado && !bloqueadoPor(s, avances)) ?? "cuero3";
}

/** Siempre los mismos elementos: al cargar el avance solo cambia el texto, sin saltos. */
function Banda({ avances }: { avances: Record<Slug, Progreso> | null }) {
  const slug = avances ? actual(avances) : "cuero1";
  const curso = CURSOS[slug];
  const p = avances?.[slug];
  const n = p ? proximaClase(curso, p) : null;
  const k = n ? curso.clases[n - 1] : null;
  const fin = !!p && !k;
  return (
    <section className="banda py-4!" aria-busy={!avances}>
      <div className="contenedor grid items-center gap-8 lg:grid-cols-[3fr_2fr]">
        <div>
          <p className="text-sm font-bold text-cuero-texto">{curso.titulo}</p>
          <h1 className="mt-2">
            {k ? k.titulo : fin ? "Hiciste todas las clases" : "Buscando tu próxima clase"}
          </h1>
          <p className="mt-3 text-suave">{k ? `Clase ${k.n} de ${curso.clases.length} · ${k.objetivo}` : "Tres cursos, uno después del otro."}</p>
          <Link href={`/${slug}${k ? `/clase/${k.n}/` : fin ? "/portfolio/" : "/"}`} className="boton boton-sobre mt-3 max-sm:w-full">
            {fin ? "Ver portfolio" : !p || !k ? "Entrar al curso" : estadoClase(p, k.n) === "en curso" ? "Seguir clase" : "Empezar clase"}
          </Link>
        </div>
        <div className="hidden w-full max-w-44 justify-self-end rounded-xl bg-papel p-2 lg:block" data-curso={slug}>
          <Ilustracion curso={slug} id={(curso.proyectos.find((x) => x.clase >= (n ?? curso.clases.length)) ?? curso.proyectos[0]).id} />
        </div>
      </div>
    </section>
  );
}

function Tarjeta({ slug, avances }: { slug: Slug; avances: Record<Slug, Progreso> | null }) {
  const curso = CURSOS[slug];
  const p = avances?.[slug];
  const r = p ? resumenCurso(curso, p) : null;
  const previo = avances ? bloqueadoPor(slug, avances) : slug === "cuero1" ? null : "cuero1";
  const estado = !avances ? "…" : previo ? "Cerrado" : r!.aprobado ? "Aprobado" : empezo(p!) ? "En curso" : "Para empezar";
  return (
    <li data-curso={slug} className="flex max-w-none flex-col overflow-hidden rounded-2xl border border-linea border-t-4 border-t-cuero bg-superficie text-tinta">
      <div className="px-4 pt-4">
        <p className="text-sm font-bold text-cuero-texto">
          Nivel {NIVEL[slug].toLowerCase()} · {estado}
        </p>
        <h2>{curso.titulo}</h2>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-4 pt-2 pb-3">
        <div className={`rounded-xl bg-papel px-[35%] py-0.5 ${previo ? "opacity-50 grayscale" : ""}`}>
          <Ilustracion curso={slug} id={PORTADA[slug]} />
        </div>
        <p>
          {curso.datos.clases} clases y {curso.datos.proyectos} proyectos en {curso.datos.semanas} semanas.
        </p>
        <div>
          <p className="font-bold">
            {r?.clases ?? 0} de {curso.clases.length} clases
          </p>
          <progress className="h-1.5 w-full" max={curso.clases.length} value={r?.clases ?? 0} aria-label={`Clases hechas de ${curso.titulo}`} />
        </div>
        {!previo && curso.requisitos && <p className="text-sm text-suave">Requisito: {curso.requisitos}</p>}
        {previo ? (
          avances && <QueFalta titulo={curso.titulo} pendientes={pendientesDe(slug, avances)} avances={avances} />
        ) : (
          <Link className="boton boton-lleno mt-auto" href={`/${slug}/`}>
            {r?.aprobado ? "Repasar" : p && empezo(p) ? "Seguir" : "Entrar"}
          </Link>
        )}
      </div>
    </li>
  );
}

export function Inicio() {
  const avances = useAvances();
  return (
    <>
      <div data-curso={avances ? actual(avances) : "cuero1"}>
        <Banda avances={avances} />
      </div>
      <section className="contenedor pt-3" aria-labelledby="cursos">
        <h2 id="cursos">Los tres cursos</h2>
        <ol className="mt-3 grid gap-4 md:grid-cols-3">
          {SLUGS.map((s) => (
            <Tarjeta key={s} slug={s} avances={avances} />
          ))}
        </ol>
      </section>
    </>
  );
}
