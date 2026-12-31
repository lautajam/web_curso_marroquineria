"use client";

import { minimo } from "@/lib/curso";
import { useCurso } from "@/lib/contexto";
import { useState } from "react";

import { fecha, total } from "@/lib/estado";
import { useAcciones, useProgreso } from "@/lib/progreso";

const textoVeredicto = (n: number, piso: number) => `${n} de 20 · ${n >= piso ? "aprobado" : `para aprobar faltan ${piso - n}`}`;

export function Rubrica({ id }: { id: string }) {
  const { curso } = useCurso();
  const { actualizarProyecto } = useAcciones();
  const p = useProgreso();
  const veredicto = (n: number) => textoVeredicto(n, minimo(curso));
  const historial = p?.proyectos[id]?.historial ?? [];
  const ultimo = historial.at(-1);
  const [borrador, setBorrador] = useState<number[] | null>(null);
  const editando = borrador !== null || (!!p && !ultimo);
  const puntos = borrador ?? [];
  const completos = curso.rubrica.every((_, i) => puntos[i]);
  const suma = puntos.reduce((s, n) => s + (n ?? 0), 0);

  return (
    <section aria-labelledby="rubrica">
      <h2 id="rubrica">Rúbrica</h2>
      <p className="max-w-none text-sm text-suave">{curso.aprobacion}</p>

      {ultimo && !editando && (
        <div className="mt-2">
          <p className="text-2xl font-bold">{veredicto(total(ultimo))}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {curso.rubrica.map((r, i) => (
              <li key={r.criterio}>
                <strong>
                  {r.criterio}: {ultimo.puntos[i]}.
                </strong>{" "}
                {r.niveles[ultimo.puntos[i] - 1]}
              </li>
            ))}
          </ul>
          <button type="button" className="boton mt-3" onClick={() => setBorrador([])}>
            Volver a puntuar
          </button>
        </div>
      )}

      {editando && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!completos) return;
            actualizarProyecto(id, (x) => {
              x.historial.push({ fecha: new Date().toISOString(), puntos: [...puntos] });
            });
            setBorrador(null);
          }}
        >
          {curso.rubrica.map((r, i) => (
            <fieldset key={r.criterio} className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-linea pb-2">
              <legend className="sr-only">{r.criterio}</legend>
              <span aria-hidden="true" className="w-32 flex-none font-bold">
                {r.criterio}
              </span>
              <span className="flex gap-1">
                {r.niveles.map((nivel, j) => (
                  <label key={j} title={nivel} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-linea-fuerte font-bold has-checked:border-cuero has-checked:bg-cuero has-checked:text-sobre-cuero has-focus-visible:outline-2 has-focus-visible:outline-hilo">
                    <input
                      type="radio"
                      className="sr-only"
                      name={`${id}-${i}`}
                      aria-label={`${j + 1}: ${nivel}`}
                      checked={puntos[i] === j + 1}
                      onChange={() => {
                        const nuevo = [...puntos];
                        nuevo[i] = j + 1;
                        setBorrador(nuevo);
                      }}
                    />
                    {j + 1}
                  </label>
                ))}
              </span>
              <span className="min-w-40 flex-1 text-sm text-suave">{puntos[i] ? r.niveles[puntos[i] - 1] : `1: ${r.niveles[0]} · 4: ${r.niveles[3]}`}</span>
            </fieldset>
          ))}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="mr-auto text-lg font-bold" role="status">
              {completos ? veredicto(suma) : `Total por ahora: ${suma} de 20`}
            </p>
            <button type="submit" className="boton boton-lleno" disabled={!completos}>
              Guardar puntaje
            </button>
            {ultimo && (
              <button type="button" className="boton" onClick={() => setBorrador(null)}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}

      {historial.length > 1 && (
        <details className="mt-4">
          <summary className="min-h-11 content-center font-bold">Historial de puntajes</summary>
          <ul>
            {[...historial].reverse().map((h) => (
              <li key={h.fecha}>
                {fecha(h.fecha)}: {total(h)} de 20 ({h.puntos.join(", ")})
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
