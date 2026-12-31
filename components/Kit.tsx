"use client";

import { useCurso } from "@/lib/contexto";
import { useState } from "react";
import { Lados } from "./Lados";
import type { Curso } from "@/lib/esquema";

import { estadoKit, fecha, pesos } from "@/lib/estado";
import { useAcciones, useProgreso, vacio, type EstadoKit, type Progreso } from "@/lib/progreso";

type Item = Curso["kit"][number];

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
    <span className="flex flex-none items-center gap-1 text-sm">
      $
      <input
        className="campo min-h-9! w-16! px-2! py-0!"
        inputMode="decimal"
        placeholder="—"
        value={texto ?? (precio === null ? "" : String(precio))}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={guardar}
        onKeyDown={(e) => e.key === "Enter" && guardar()}
        aria-invalid={!!error}
        aria-label={`Precio de ${item.item}`}
        title={error || undefined}
      />
      <span role="alert" className="sr-only">
        {error}
      </span>
    </span>
  );
}

/** Una cosa por tarjeta: tilde si ya la tenés, qué es y cuánto sale. */
function Fila({ item, p, cargando }: { item: Item; p: Progreso; cargando: boolean }) {
  const { actualizar } = useAcciones();
  const { estado, precio } = estadoKit(p, item);
  const aclaracion = [
    estado === "buscar en casa" ? "Buscalo en casa." : "",
    item.estado === "en carrito" ? "Está en el carrito." : "",
    item.estado.startsWith("semana") ? `Se compra en la ${item.estado}.` : "",
    item.nota,
    item.donde,
  ]
    .filter(Boolean)
    .join(" ");
  const tengo = estado === "lo tengo";
  return (
    <li className="opcion min-h-12 max-w-none cursor-default! gap-2! px-3! py-1!">
      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 self-stretch" title={[item.item, aclaracion].filter(Boolean).join(". ")}>
        <input
          type="checkbox"
          className="flex-none"
          aria-label={`Ya tengo: ${item.item}`}
          checked={tengo}
          disabled={cargando}
          onChange={(e) => {
            // Al destildar vuelve a como venía en la lista.
            const v: EstadoKit = e.target.checked ? "lo tengo" : item.estado === "buscar en casa" ? "buscar en casa" : "comprar";
            actualizar((x) => {
              x.kit[item.item] = { ...x.kit[item.item], estado: v };
            });
          }}
        />
        <span className="min-w-0 leading-tight">
          <span className={`text-sm font-bold ${aclaracion ? "line-clamp-1" : "line-clamp-2"} ${tengo ? "text-suave line-through" : ""}`}>{item.item}</span>
          {aclaracion && <span className="line-clamp-1 text-sm text-suave">{aclaracion}</span>}
        </span>
      </label>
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
  const tenes = curso.kit.length - faltan.length;
  const etapas = [...new Set(curso.kit.map((i) => i.etapa))].sort();
  return (
    <>
      <div className="panel mb-4 flex flex-wrap items-center gap-x-8 gap-y-2 py-3!" role="status">
        <p className="font-serif text-3xl font-bold text-cuero-texto">Falta: {cargando ? "…" : pesos(suma)}</p>
        <div className="min-w-56 flex-1">
          <p>
            Tenés {tenes} de {curso.kit.length}: {faltan.length} por conseguir{sinPrecio > 0 ? `, ${sinPrecio} sin precio` : ""}
          </p>
          <progress className="mt-1 block h-2 w-full" max={curso.kit.length} value={tenes} aria-label="Materiales que ya tenés" />
        </div>
        {/* Mediodía: para que la fecha no se corra un día por la zona horaria. */}
        <p className="max-w-60 text-sm text-suave">{curso.datos.fechaPrecios ? `Precios vistos el ${fecha(`${curso.datos.fechaPrecios}T12:00:00`)}, sin envío.` : "Los precios los cargás vos cuando cotizás."}</p>
      </div>
      <Lados
        nombre="Etapas"
        angosto
        lados={etapas.map((etapa) => {
          const lista = curso.kit.filter((i) => i.etapa === etapa);
          const tengo = lista.filter((i) => estadoKit(p, i).estado === "lo tengo").length;
          return {
            id: String(etapa),
            titulo: `Etapa ${etapa}`,
            detalle: `Tenés ${tengo} de ${lista.length}`,
            marca: etapa,
            lista: tengo === lista.length,
            // Pocas cosas: una debajo de la otra, repartiendo el alto. Muchas: dos columnas.
            cuerpo: (
              <ul className={lista.length > 6 ? "grid content-start gap-1 md:grid-cols-2 md:gap-x-2" : "flex h-full flex-col gap-2 *:flex-1 *:lg:max-h-24"}>
                {lista.map((i) => (
                  <Fila key={i.item} item={i} p={p} cargando={cargando} />
                ))}
              </ul>
            ),
          };
        })}
      />
    </>
  );
}
