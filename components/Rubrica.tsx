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
      <p>{curso.aprobacion}</p>

      {ultimo && !editando && (
        <div className="panel mt-3">
          <p className="text-2xl font-bold">{veredicto(total(ultimo))}</p>
          <ul className="mt-2">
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
          <div className="grid gap-x-6 lg:grid-cols-2">
          {curso.rubrica.map((r, i) => (
            <fieldset key={r.criterio} className="mt-4">
              <legend className="titulo-item">{r.criterio}</legend>
              {r.niveles.map((nivel, j) => (
                <label key={j} className="opcion mt-2">
                  <input
                    type="radio"
                    name={`${id}-${i}`}
                    checked={puntos[i] === j + 1}
                    onChange={() => {
                      const nuevo = [...puntos];
                      nuevo[i] = j + 1;
                      setBorrador(nuevo);
                    }}
                  />
                  <span>
                    {j + 1}. {nivel}
                  </span>
                </label>
              ))}
            </fieldset>
          ))}
          </div>
          <p className="mt-4 text-xl font-bold" role="status">
            {completos ? veredicto(suma) : `Total por ahora: ${suma} de 20`}
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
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
