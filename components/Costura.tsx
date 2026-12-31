"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useCurso } from "@/lib/contexto";

/** Una puntada sobre el cuero: dos agujeros y, si la clase está hecha, el hilo. */
export function Puntada({ hecha, nueva = false }: { hecha: boolean; nueva?: boolean }) {
  const quieto = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
      <circle cx="5" cy="17" r="2.6" fill="#000" opacity="0.42" />
      <circle cx="19" cy="7" r="2.6" fill="#000" opacity="0.42" />
      {!hecha && <path d="M7.5 15.2 L16.5 8.8" stroke="currentColor" strokeWidth="1.6" strokeDasharray="1.5 2.5" opacity="0.55" />}
      {hecha && (
        <>
          <motion.path
            d="M5 17 L19 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.6"
            strokeLinecap="round"
            initial={nueva && !quieto ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          />
        </>
      )}
    </svg>
  );
}

export function CosturaChica({ hechas }: { hechas: number[] }) {
  const { curso } = useCurso();
  return (
    <span className="flex h-4 w-full max-w-64 items-center rounded-full bg-cuero px-1.5 text-sobre-cuero" aria-hidden="true">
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
        <h2 id="costura">Tu costura</h2>
        <p className="font-bold">{hechas ? `${hechas.length} de ${total} clases hechas` : " "}</p>
      </div>
      <ol className="mt-3 grid grid-cols-6 gap-y-1.5 text-sobre-cuero sm:grid-cols-8 lg:grid-cols-[repeat(var(--puntadas),minmax(0,1fr))]" style={{ "--puntadas": total > 24 ? Math.ceil(total / 2) : total } as React.CSSProperties}>
        {curso.clases.map((k) => (
          <li
            key={k.n}
            className="border-y-2 sm:border-y-4 border-cuero-hondo bg-cuero max-sm:[&:nth-child(6n)]:rounded-r-xl max-sm:[&:nth-child(6n+1)]:rounded-l-xl sm:max-lg:[&:nth-child(8n)]:rounded-r-2xl sm:max-lg:[&:nth-child(8n+1)]:rounded-l-2xl lg:first:rounded-l-2xl lg:last:rounded-r-2xl"
          >
            <Link
              href={ruta(`/clase/${k.n}/`)}
              className="flex h-11 items-center sm:h-14 justify-center rounded-lg hover:bg-cuero-hondo focus-visible:-outline-offset-4 focus-visible:outline-sobre-cuero"
              aria-label={`Clase ${k.n}: ${k.titulo}${hechas?.includes(k.n) ? " (hecha)" : ""}`}
              title={`Clase ${k.n}: ${k.titulo}`}
              onMouseEnter={() => setFoco(k.n)}
              onMouseLeave={() => setFoco(null)}
              onFocus={() => setFoco(k.n)}
              onBlur={() => setFoco(null)}
            >
              <span className="block h-7 w-7 sm:h-9 sm:w-9">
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
