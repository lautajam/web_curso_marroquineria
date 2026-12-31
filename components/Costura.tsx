"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useCurso } from "@/lib/contexto";

/** Una puntada: inclinada y llena si la clase está hecha, apenas marcada si no. */
export function Puntada({ hecha, nueva = false }: { hecha: boolean; nueva?: boolean }) {
  const quieto = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
      {hecha ? (
        <motion.path
          d="M6 17 L18 7"
          fill="none"
          stroke="var(--cuero)"
          strokeWidth="4"
          strokeLinecap="round"
          initial={nueva && !quieto ? { pathLength: 0 } : false}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />
      ) : (
        <path d="M6 17 L18 7" stroke="var(--linea-fuerte)" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** Todas las clases numeradas: llena si está hecha, marcada la que sigue. */
export function Avance({ hechas, proxima, className = "" }: { hechas: number[] | null; proxima: number | null; className?: string }) {
  const { curso, ruta } = useCurso();
  const total = curso.clases.length;
  return (
    <section aria-labelledby="avance" className={`panel flex flex-col ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="avance">Tu avance</h2>
        <p className="text-sm text-suave">{hechas ? `${hechas.length} de ${total} clases` : " "}</p>
      </div>
      {/* Siempre cuatro filas, que se estiran hasta llenar la tarjeta. */}
      <ol className="mt-3 grid flex-1 auto-rows-fr gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.ceil(total / 4)}, minmax(0, 1fr))` }}>
        {curso.clases.map((k) => {
          const hecha = !!hechas?.includes(k.n);
          return (
            <li key={k.n}>
              <Link
                href={ruta(`/clase/${k.n}/`)}
                aria-label={`Clase ${k.n}: ${k.titulo}${hecha ? " (hecha)" : ""}`}
                title={`Clase ${k.n}: ${k.titulo}`}
                className={`grid h-full min-h-11 place-items-center rounded-lg border text-lg font-bold tabular-nums hover:border-cuero ${
                  hecha ? "border-cuero bg-cuero text-sobre-cuero" : k.n === proxima ? "border-2 border-cuero text-cuero-texto" : "border-linea bg-papel text-suave"
                }`}
              >
                {k.n}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
