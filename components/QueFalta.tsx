"use client";

import { useRef } from "react";
import { Falta } from "./Candado";
import { CURSOS, type Slug } from "@/lib/curso";
import type { Progreso } from "@/lib/progreso";

/** El botón de un curso cerrado: abre una ventana con lo que falta aprobar. */
export function QueFalta({ titulo, pendientes, avances }: { titulo: string; pendientes: Slug[]; avances: Record<Slug, Progreso> }) {
  const ventana = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="boton mt-auto" aria-haspopup="dialog" onClick={() => ventana.current?.showModal()}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        Ver qué me falta
      </button>
      <dialog
        ref={ventana}
        aria-label={`Qué falta para abrir ${titulo}`}
        className="m-auto max-h-[90dvh] w-[min(100%-2rem,28rem)] overflow-y-auto rounded-2xl border border-linea-fuerte bg-superficie p-5 text-tinta backdrop:bg-black/65"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <h2>Para abrir {titulo}</h2>
        <p className="mt-1 text-sm text-suave">{pendientes.length > 1 ? "Tenés que aprobar estos dos cursos." : "Tenés que aprobar el curso anterior."}</p>
        {pendientes.map((s) => (
          <section key={s} data-curso={s} className="mt-4 border-t border-linea pt-4">
            <h3 className="mb-2">{CURSOS[s].titulo}</h3>
            <Falta slug={s} p={avances[s]} />
          </section>
        ))}
        <form method="dialog" className="mt-5 flex justify-end">
          <button className="boton boton-lleno">Entendido</button>
        </form>
      </dialog>
    </>
  );
}
