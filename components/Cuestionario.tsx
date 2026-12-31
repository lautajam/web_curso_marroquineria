"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Remache } from "./Taller";

import { useAcciones, useProgreso } from "@/lib/progreso";


function mezclar(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Ronda({ unidad, repetir }: { unidad: number; repetir: () => void }) {
  const { curso, ruta } = useCurso();
  const { actualizar } = useAcciones();
  const preguntas = curso.quiz.find((q) => q.unidad === unidad)!.preguntas;
  const [orden] = useState(() => preguntas.map((q) => mezclar(q.opciones.length)));
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const titulo = useRef<HTMLHeadingElement>(null);
  const q = preguntas[i];

  useEffect(() => {
    if (i > 0) titulo.current?.focus();
  }, [i]);

  if (!q)
    return (
      <div className="panel">
        <h2 ref={titulo} tabIndex={-1}>
          Acertaste {aciertos} de {preguntas.length}
        </h2>
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" className="boton boton-lleno" onClick={repetir}>
            Repetir
          </button>
          <Link className="boton" href={ruta("/cuestionarios/")}>
            Otras unidades
          </Link>
        </div>
      </div>
    );

  return (
    <div>
      <p>
        Pregunta {i + 1} de {preguntas.length}
      </p>
      <h2 ref={titulo} tabIndex={-1} className="mt-1">
        {q.pregunta}
      </h2>
      <ul className="mt-4 space-y-3">
        {orden[i].map((o) => {
          const marca = elegida === null ? "" : o === q.correcta ? "Correcta" : o === elegida ? "Tu respuesta" : "";
          return (
            <li key={o}>
              <button
                type="button"
                className={`boton boton-grande w-full justify-between ${marca === "Correcta" ? "boton-lleno" : ""}`}
                aria-disabled={elegida !== null}
                onClick={() => {
                  if (elegida !== null) return;
                  setElegida(o);
                  if (o === q.correcta) setAciertos(aciertos + 1);
                }}
              >
                <span>{q.opciones[o]}</span>
                <span>{marca}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {elegida !== null && (
          <div className="panel mt-4">
            <p className="font-bold">{elegida === q.correcta ? "Bien." : "No era esa."}</p>
            <p>{q.explicacion}</p>
          </div>
        )}
      </div>
      {elegida !== null && (
        <button
          type="button"
          className="boton boton-lleno boton-grande mt-4"
          onClick={() => {
            if (i === preguntas.length - 1)
              actualizar((p) => {
                p.cuestionarios[unidad] = { aciertos, total: preguntas.length, fecha: new Date().toISOString() };
              });
            setElegida(null);
            setI(i + 1);
          }}
        >
          {i === preguntas.length - 1 ? "Ver resultado" : "Siguiente"}
        </button>
      )}
    </div>
  );
}

const nada = () => () => {};

export function Cuestionario({ unidad }: { unidad: number }) {
  const [vuelta, setVuelta] = useState(0);
  // Las opciones se mezclan solo en el navegador, para no chocar con el HTML generado.
  const listo = useSyncExternalStore(nada, () => true, () => false);
  if (!listo) return <p className="min-h-96">Preparando las preguntas…</p>;
  return <Ronda key={vuelta} unidad={unidad} repetir={() => setVuelta(vuelta + 1)} />;
}

export function ListaCuestionarios() {
  const { curso, ruta } = useCurso();
  const p = useProgreso();
  return (
    <ul className="space-y-4">
      {curso.quiz.map((q) => {
        const r = p?.cuestionarios[q.unidad];
        return (
          <li key={q.unidad} className="panel max-w-none">
            <Link href={ruta(`/cuestionarios/${q.unidad}/`)} className="flex items-center gap-4">
              <Remache>{q.unidad}</Remache>
              <span>
              <span className="block font-serif text-xl font-bold">
                {curso.unidades[q.unidad - 1].titulo}
              </span>
              <span className="block min-h-7">{r ? `Última vez: ${r.aciertos} de ${r.total}` : "Sin responder"}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
