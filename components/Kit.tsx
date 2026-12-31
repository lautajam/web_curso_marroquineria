"use client";

import { useCurso } from "@/lib/contexto";
import { useState } from "react";
import type { Curso } from "@/lib/esquema";

import { estadoKit, fecha, pesos } from "@/lib/estado";
import { useAcciones, useProgreso, vacio, type EstadoKit, type Progreso } from "@/lib/progreso";

type Item = Curso["kit"][number];
const ESTADOS: EstadoKit[] = ["comprar", "buscar en casa", "lo tengo"];

function Precio({ item, precio }: { item: Item; precio: number | null }) {
  const { actualizar } = useAcciones();
  const [texto, setTexto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const guardar = () => {
    if (texto === null) return;
    const limpio = texto.trim();
    const valor = limpio === "" ? null : Number(limpio.replace(/[$\s]|\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
    if (valor !== null && !(valor >= 0 && valor < 1e9)) {
      setError("Escribí solo el número, por ejemplo 5360.");
      return;
    }
    actualizar((p) => {
      p.kit[item.item] = { ...p.kit[item.item], precio: valor };
    });
    setTexto(null);
    setError("");
  };
  return (
    <label className="flex flex-wrap items-center gap-2">
      <span>Precio $</span>
      <input
        className="campo w-32"
        inputMode="decimal"
        placeholder="sin precio"
        value={texto ?? (precio === null ? "" : String(precio))}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={guardar}
        onKeyDown={(e) => e.key === "Enter" && guardar()}
        aria-invalid={!!error}
        aria-label={`Precio de ${item.item}`}
      />
      <span role="alert">{error}</span>
    </label>
  );
}

function Fila({ item, p, cargando }: { item: Item; p: Progreso; cargando: boolean }) {
  const { actualizar } = useAcciones();
  const { estado, precio } = estadoKit(p, item);
  return (
    <li className={`max-w-none rounded-2xl border-2 p-4 ${estado === "lo tengo" ? "border-hilo bg-cuero-claro" : "border-linea"}`}>
      <p className="font-serif text-xl font-bold">{item.item}</p>
      {item.donde && <p>{item.donde}</p>}
      {item.nota && <p>{item.nota}</p>}
      {item.estado === "en carrito" && <p>Está en el carrito.</p>}
      {item.estado.startsWith("semana") && <p>Se compra en la {item.estado}.</p>}
      <fieldset className="my-3 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap" disabled={cargando}>
        <legend className="sr-only">{item.item}</legend>
        {ESTADOS.map((e) => (
          <label key={e} className="opcion max-sm:flex-col max-sm:justify-center max-sm:gap-1 max-sm:px-1 max-sm:text-center max-sm:text-sm">
            <input
              type="radio"
              name={item.item}
              checked={estado === e}
              onChange={() =>
                actualizar((x) => {
                  x.kit[item.item] = { ...x.kit[item.item], estado: e };
                })
              }
            />
            {e}
          </label>
        ))}
      </fieldset>
      <Precio item={item} precio={precio} />
    </li>
  );
}

export function Kit() {
  const { curso } = useCurso();
  // La lista sale en el HTML con los datos del curso; lo del alumno se completa al cargar.
  const guardado = useProgreso();
  const p = guardado ?? vacio();
  const cargando = !guardado;
  const faltan = curso.kit.map((i) => estadoKit(p, i)).filter((x) => x.estado !== "lo tengo");
  const suma = faltan.reduce((s, x) => s + (x.precio ?? 0), 0);
  const sinPrecio = faltan.filter((x) => x.precio === null).length;
  return (
    <>
      <div className="panel" role="status">
        <p className="text-2xl font-bold">Falta: {cargando ? "…" : pesos(suma)}</p>
        <p>
          {cargando
            ? "Calculando lo que falta según lo que ya marcaste en la lista."
            : `${faltan.length} cosas por conseguir${sinPrecio > 0 ? `; ${sinPrecio} sin precio, que no suman` : ""}.`}
        </p>
        {/* Mediodía: para que la fecha no se corra un día por la zona horaria. */}
        <p>
          {curso.datos.fechaPrecios
            ? `Precios vistos el ${fecha(`${curso.datos.fechaPrecios}T12:00:00`)}, sin envío ni importación.`
            : "Los precios los cargás vos cuando cotizás."}
        </p>
      </div>
      {[...new Set(curso.kit.map((i) => i.etapa))].sort().map((etapa) => (
        <section key={etapa} className="mt-8" aria-labelledby={`etapa-${etapa}`}>
          <h2 id={`etapa-${etapa}`}>Etapa {etapa}</h2>
          <ul className="mt-3 grid gap-4 md:grid-cols-2">
            {curso.kit
              .filter((i) => i.etapa === etapa)
              .map((i) => (
                <Fila key={i.item} item={i} p={p} cargando={cargando} />
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
