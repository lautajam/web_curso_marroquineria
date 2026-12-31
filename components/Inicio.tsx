"use client";

import Link from "next/link";
import { Falta, useAvances } from "./Candado";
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
    <section className="banda" aria-busy={!avances}>
      <div className="contenedor">
        <div className="min-h-72 sm:min-h-80">
          <p className="font-bold sm:text-xl">{curso.titulo}</p>
          <h1 className="mt-2" style={{ fontSize: "clamp(1.9rem, 7.5vw, 4rem)", lineHeight: 1.08 }}>
            {k ? k.titulo : fin ? "Hiciste todas las clases" : "Buscando tu próxima clase"}
          </h1>
          <p className="mt-3 sm:mt-4 sm:text-xl">{k ? `Clase ${k.n} de ${curso.clases.length} · ${k.objetivo}` : "Tres cursos, uno después del otro."}</p>
          <Link href={`/${slug}${k ? `/clase/${k.n}/` : fin ? "/portfolio/" : "/"}`} className="boton boton-grande boton-sobre mt-4 max-sm:w-full sm:mt-6">
            {fin ? "Ver portfolio" : !p || !k ? "Entrar al curso" : estadoClase(p, k.n) === "en curso" ? "Seguir clase" : "Empezar clase"}
          </Link>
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
    <li data-curso={slug} className="flex max-w-none flex-col overflow-hidden rounded-2xl border-2 border-linea bg-fondo text-tinta">
      <div className="banda px-4" style={{ paddingBlock: "1.5rem" }}>
        <p className="font-bold">
          Nivel {NIVEL[slug].toLowerCase()} · {estado}
        </p>
        <h2>{curso.titulo}</h2>
      </div>
      <div className="flex flex-1 flex-col gap-3 bg-cuero-claro p-4">
        <div className={`mx-auto w-44 rounded-2xl bg-papel p-2 ${previo ? "opacity-50 grayscale" : ""}`}>
          <Ilustracion curso={slug} id={PORTADA[slug]} />
        </div>
        <p>
          {curso.datos.clases} clases y {curso.datos.proyectos} proyectos en {curso.datos.semanas} semanas.
        </p>
        <div>
          <p className="font-bold">
            {r?.clases ?? 0} de {curso.clases.length} clases
          </p>
          <progress className="h-3 w-full" max={curso.clases.length} value={r?.clases ?? 0} aria-label={`Clases hechas de ${curso.titulo}`} />
        </div>
        {previo ? (
          <div>
            <p className="font-bold">Se abre al aprobar {(avances ? pendientesDe(slug, avances) : [previo]).map((s) => CURSOS[s].titulo).join(" y ")}:</p>
            {avances &&
              pendientesDe(slug, avances).map((s) => (
                <div key={s} className="mt-2">
                  <p>{CURSOS[s].titulo}:</p>
                  <Falta slug={s} p={avances[s]} />
                </div>
              ))}
          </div>
        ) : (
          curso.requisitos && <p>Requisito: {curso.requisitos}</p>
        )}
        {previo ? (
          <p className="boton mt-auto opacity-45" aria-disabled="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            Cerrado
          </p>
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
      <section className="contenedor pt-8" aria-labelledby="cursos">
        <h2 id="cursos">Los tres cursos</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {SLUGS.map((s) => (
            <Tarjeta key={s} slug={s} avances={avances} />
          ))}
        </ol>
      </section>
    </>
  );
}
