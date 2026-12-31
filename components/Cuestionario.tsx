"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Ilustracion } from "./Ilustraciones";
import { Lados } from "./Lados";

import { useAcciones, useProgreso } from "@/lib/progreso";


function mezclar(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Ronda({ unidad, repetir, suelto }: { unidad: number; repetir: () => void; suelto: boolean }) {
  const { curso, ruta, slug } = useCurso();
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

  const unidadActual = curso.unidades[unidad - 1];
  // La pieza que se hace en esta unidad, si la hay.
  const pieza = curso.proyectos.find((x) => curso.clases[x.clase - 1].unidad === unidad);
  const marco = `flex flex-col gap-4 ${suelto ? "panel min-h-[24rem]" : "lg:h-full"}`;

  if (!q) {
    const todo = aciertos === preguntas.length;
    return (
      <div className={`${marco} items-center justify-center text-center`}>
        <p aria-hidden="true" className="grid h-28 w-28 place-items-center rounded-full border-4 border-cuero font-serif text-4xl font-bold">
          {aciertos}/{preguntas.length}
        </p>
        <h2 ref={titulo} tabIndex={-1}>
          Acertaste {aciertos} de {preguntas.length}
        </h2>
        <p className="text-suave">{todo ? "Todo bien. La unidad quedó clara." : "Repasá las ideas clave de la unidad y probá de nuevo."}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" className="boton boton-lleno" onClick={repetir}>
            Repetir
          </button>
          <Link className="boton" href={ruta("/curso/")}>
            Ver las clases
          </Link>
          {suelto && (
            <Link className="boton" href={ruta("/cuestionarios/")}>
              Otras unidades
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={marco}>
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-cuero-texto">
            Unidad {unidad} · {unidadActual.titulo}
          </p>
          <p className="mt-1 text-sm text-suave">
            Pregunta {i + 1} de {preguntas.length}
          </p>
          <div aria-hidden="true" className="mt-2 flex max-w-56 gap-1.5">
            {preguntas.map((x, n) => (
              <span key={x.pregunta} className={`h-1.5 flex-1 rounded-full ${n < i || (n === i && elegida !== null) ? "bg-cuero" : n === i ? "bg-cuero/45" : "bg-linea"}`} />
            ))}
          </div>
        </div>
        {pieza && (
          <span aria-hidden="true" className="tapete hidden w-24 flex-none p-1 sm:block">
            <Ilustracion curso={slug} id={pieza.id} />
          </span>
        )}
      </div>
      <h2 ref={titulo} tabIndex={-1} className="font-serif text-2xl!">
        {q.pregunta}
      </h2>
      <ul className="grid min-h-0 flex-1 gap-3 sm:grid-cols-3">
        {orden[i].map((o, n) => {
          const correcta = elegida !== null && o === q.correcta;
          const errada = elegida !== null && o === elegida && o !== q.correcta;
          return (
            <li key={o} className="flex max-w-none">
              <button
                type="button"
                className={`flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 p-3 text-center font-bold ${
                  correcta ? "border-cuero bg-cuero/15" : errada ? "border-[light-dark(#a3261f,#f2a099)]" : "border-linea hover:border-cuero aria-disabled:opacity-60 aria-disabled:hover:border-linea"
                }`}
                aria-disabled={elegida !== null}
                onClick={() => {
                  if (elegida !== null) return;
                  setElegida(o);
                  if (o === q.correcta) setAciertos(aciertos + 1);
                }}
              >
                <span aria-hidden="true" className={`grid h-10 w-10 place-items-center rounded-full ${correcta ? "bg-cuero text-sobre-cuero" : "bg-papel text-cuero-texto"}`}>
                  {correcta ? "✓" : errada ? "✕" : "ABCD"[n]}
                </span>
                <span>{q.opciones[o]}</span>
                {(correcta || errada) && <span className="text-sm">{correcta ? "Correcta" : "Tu respuesta"}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex min-h-16 items-center gap-4 rounded-xl bg-papel px-4 py-2" aria-live="polite">
        {elegida === null ? (
          <p className="text-sm text-suave">Al terminar esta unidad: {unidadActual.resultado}</p>
        ) : (
          <>
            <p className="min-w-0 flex-1">
              <strong>{elegida === q.correcta ? "Bien. " : "No era esa. "}</strong>
              {q.explicacion}
            </p>
            <button
              type="button"
              className="boton boton-lleno flex-none"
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
          </>
        )}
      </div>
    </div>
  );
}

const nada = () => () => {};

/** `suelto`: en su propia página, con el enlace para volver a las demás. */
export function Cuestionario({ unidad, suelto = true }: { unidad: number; suelto?: boolean }) {
  const [vuelta, setVuelta] = useState(0);
  // Las opciones se mezclan solo en el navegador, para no chocar con el HTML generado.
  const listo = useSyncExternalStore(nada, () => true, () => false);
  if (!listo) return <p className="min-h-96">Preparando las preguntas…</p>;
  return <Ronda key={vuelta} unidad={unidad} suelto={suelto} repetir={() => setVuelta(vuelta + 1)} />;
}

/** Las unidades a un costado y el cuestionario de la elegida ahí mismo. */
export function ListaCuestionarios() {
  const { curso } = useCurso();
  const p = useProgreso();
  return (
    <Lados
      nombre="Unidades"
      lados={curso.quiz.map((q) => {
        const r = p?.cuestionarios[q.unidad];
        return {
          id: String(q.unidad),
          titulo: curso.unidades[q.unidad - 1].titulo,
          detalle: r ? `Última vez: ${r.aciertos} de ${r.total}` : "Sin responder",
          marca: q.unidad,
          lista: !!r && r.aciertos === r.total,
          cuerpo: <Cuestionario unidad={q.unidad} suelto={false} />,
        };
      })}
    />
  );
}
