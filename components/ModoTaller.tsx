"use client";

import { useCurso } from "@/lib/contexto";
import { useEffect, useRef, useState } from "react";
import { BarraPlan } from "./BarraPlan";
import { Remache } from "./Taller";
import { AVISOS } from "@/lib/avisos";
import { type Clase } from "@/lib/curso";
import type { Cronometro } from "@/lib/useCronometro";

/** Evita que la pantalla se apague mientras se trabaja. */
function usePantallaEncendida() {
  useEffect(() => {
    let traba: WakeLockSentinel | null = null;
    let activo = true;
    const pedir = async () => {
      if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
      try {
        const nueva = await navigator.wakeLock.request("screen");
        if (activo) traba = nueva;
        else void nueva.release();
      } catch {}
    };
    void pedir();
    document.addEventListener("visibilitychange", pedir);
    return () => {
      activo = false;
      document.removeEventListener("visibilitychange", pedir);
      void traba?.release().catch(() => {});
    };
  }, []);
}

type Props = {
  clase: Clase;
  paso: number;
  crono: Cronometro;
  irA: (paso: number) => void;
  salir: () => void;
  terminar: () => void;
};

export function ModoTaller({ clase, paso, crono, irA, salir, terminar }: Props) {
  const { curso, slug } = useCurso();
  const dialogo = useRef<HTMLDialogElement>(null);
  const principal = useRef<HTMLButtonElement>(null);
  const reglas = AVISOS[slug][clase.n];
  const [leido, setLeido] = useState(false);
  const avisando = !!reglas && !leido && paso === 0;
  const total = clase.pasos.length;
  const final = paso >= total;
  usePantallaEncendida();

  useEffect(() => {
    const d = dialogo.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);

  useEffect(() => {
    principal.current?.focus();
  }, [avisando, final]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || avisando) return;
      const donde = e.target as HTMLElement;
      if (donde.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") irA(Math.min(total, paso + 1));
      else if (e.key === "ArrowLeft") irA(Math.max(0, paso - 1));
      else if (e.key === " " && !donde.closest("button, a, summary")) {
        if (!e.repeat) irA(Math.min(total, paso + 1));
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [paso, total, avisando, irA]);

  return (
    <dialog
      ref={dialogo}
      aria-label={`Modo taller, clase ${clase.n}`}
      onCancel={(e) => {
        e.preventDefault();
        salir();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-fondo text-tinta open:flex"
    >
      <div className="border-b border-linea bg-superficie">
      <div className="contenedor flex items-center justify-between gap-3 py-3">
        <p className="text-xl font-bold">
          Clase {clase.n}
          {!avisando && !final && ` · Paso ${paso + 1} de ${total}`}
        </p>
        <button type="button" className="boton" onClick={salir}>
          Salir
        </button>
      </div>
      {!avisando && (
        <div className="contenedor flex gap-1.5 pb-3" aria-hidden="true">
          {clase.pasos.map((x, i) => (
            <span key={x} className={`h-1.5 flex-1 rounded-full ${i < paso ? "bg-cuero" : "bg-linea"}`} />
          ))}
        </div>
      )}
      </div>

      <div className="contenedor flex min-h-0 flex-1 flex-col py-4">
      <div className="panel flex min-h-0 flex-1 flex-col items-center overflow-y-auto text-center">
        {avisando ? (
          <div className="my-auto">
            <h2>Antes de empezar</h2>
            <ul className="mt-4 list-disc space-y-3 pl-6 text-left text-2xl">
              {reglas.map((i) => (
                <li key={i}>{curso.seguridad[i]}</li>
              ))}
            </ul>
          </div>
        ) : final ? (
          <div className="my-auto">
            <h2>Hiciste los {total} pasos</h2>
            <p className="mx-auto mt-4 text-2xl">
              <strong>Listo cuando:</strong> {clase.listo}
            </p>
          </div>
        ) : (
          <div className="my-auto flex flex-col items-center gap-5">
            <Remache className="h-14! w-14! text-2xl sm:h-20! sm:w-20! sm:text-4xl">{paso + 1}</Remache>
            <p className="font-serif font-bold" style={{ fontSize: "clamp(1.75rem, 7.5vw, 3.75rem)", lineHeight: 1.2, maxWidth: "24ch" }} aria-live="polite">
              {clase.pasos[paso]}
            </p>
          </div>
        )}
      </div>
      </div>

      {/* Reloj a la izquierda y, a la derecha, los botones del paso: una sola franja. */}
      <div className={`contenedor grid gap-4 pb-4 ${avisando ? "" : "lg:grid-cols-[22rem_minmax(0,1fr)]"}`}>
        {!avisando && (
          <div className="panel py-3!">
            <BarraPlan plan={clase.plan} crono={crono} compacta />
          </div>
        )}
        <div className="flex gap-3 *:h-full *:min-h-14 *:text-lg!">
          {avisando ? (
            <button ref={principal} type="button" className="boton boton-lleno boton-grande flex-1" onClick={() => setLeido(true)}>
              Entendido
            </button>
          ) : (
            <>
              <button type="button" className="boton boton-grande flex-1" onClick={() => irA(paso - 1)} disabled={paso === 0}>
                Anterior
              </button>
              <button ref={principal} type="button" className="boton boton-lleno boton-grande flex-[2]" onClick={() => (final ? terminar() : irA(paso + 1))}>
                {final ? "Terminé la clase" : "Hecho"}
              </button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
