"use client";

import { useAcciones, useProgreso } from "@/lib/progreso";

const CONTROL = ["Impreso al 100 %", "Escala medida", "Prototipo en cartulina", "Probado con el objeto"];

export function ListaDeControl({ id }: { id: string }) {
  const { actualizarProyecto } = useAcciones();
  const p = useProgreso();
  const marcados = p?.proyectos[id]?.control ?? [];
  return (
    <fieldset className="panel">
      <legend className="sr-only">Antes de cortar</legend>
      <h3 aria-hidden="true">Antes de cortar</h3>
      <div className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-4">
      {CONTROL.map((texto, i) => (
        <label key={texto} className="casilla">
          <input
            type="checkbox"
            disabled={!p}
            checked={marcados.includes(i)}
            onChange={(e) => {
              const v = e.target.checked;
              actualizarProyecto(id, (x) => {
                x.control = v ? [...x.control, i] : x.control.filter((y) => y !== i);
              });
            }}
          />
          {texto}
        </label>
      ))}
      </div>
    </fieldset>
  );
}

export function NotasDeDiseno({ id }: { id: string }) {
  const { actualizarProyecto } = useAcciones();
  const p = useProgreso();
  const x = p?.proyectos[id];
  return (
    <section aria-labelledby="plano">
      <h2 id="plano">Tu plano</h2>
      <div className="grid gap-4 md:grid-cols-2">
      {(["notas", "medidas"] as const).map((campo) => (
        <label key={campo} className="mt-3 block">
          <span className="block font-bold">{campo === "notas" ? "Notas" : "Medidas"}</span>
          <textarea
            rows={8}
            className="campo mt-1"
            disabled={!p}
            value={x?.[campo] ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              actualizarProyecto(id, (y) => {
                y[campo] = v;
              });
            }}
          />
        </label>
      ))}
      </div>
      <p className="mt-2 text-sm text-suave">Se guarda sola.</p>
    </section>
  );
}
