"use client";

import Link from "next/link";
import { useState } from "react";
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

export function CosturaChica({ hechas }: { hechas: number[] }) {
  const { curso } = useCurso();
  return (
    <span className="flex h-3 w-full max-w-64 items-center" aria-hidden="true">
      {curso.clases.map((c) => (
        <span key={c.n} className="h-full flex-1">
          <Puntada hecha={hechas.includes(c.n)} />
        </span>
      ))}
    </span>
  );
}

/** La costura grande: una correa por unidad en el celular, una sola en la computadora. */
export function CosturaGrande({ hechas }: { hechas: number[] | null }) {
  const { curso, ruta } = useCurso();
  const total = curso.clases.length;
  const [foco, setFoco] = useState<number | null>(null);
  const c = foco ? curso.clases[foco - 1] : null;
  return (
    <section aria-labelledby="costura">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="costura">Tu avance</h2>
        <p className="text-suave">{hechas ? `${hechas.length} de ${total} clases hechas` : " "}</p>
      </div>
      <ol
        className="mt-3 grid grid-cols-[repeat(var(--angosto),minmax(0,1fr))] rounded-xl border border-linea bg-superficie p-2 lg:grid-cols-[repeat(var(--ancho),minmax(0,1fr))]"
        style={{ "--angosto": total === 28 ? 7 : 8, "--ancho": total > 24 ? Math.ceil(total / 2) : total } as React.CSSProperties}
      >
        {curso.clases.map((k) => (
          <li key={k.n}>
            <Link
              href={ruta(`/clase/${k.n}/`)}
              className="flex h-11 items-center justify-center rounded-md hover:bg-papel focus-visible:-outline-offset-2"
              aria-label={`Clase ${k.n}: ${k.titulo}${hechas?.includes(k.n) ? " (hecha)" : ""}`}
              title={`Clase ${k.n}: ${k.titulo}`}
              onMouseEnter={() => setFoco(k.n)}
              onMouseLeave={() => setFoco(null)}
              onFocus={() => setFoco(k.n)}
              onBlur={() => setFoco(null)}
            >
              <span className="block h-6 w-6">
                <Puntada hecha={!!hechas?.includes(k.n)} />
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-2 min-h-7" aria-live="polite">
        {c ? `Clase ${c.n}: ${c.titulo}` : ""}
      </p>
    </section>
  );
}
