"use client";

import { useState } from "react";
import { Imagen } from "./Imagen";
import { useSlug } from "@/lib/contexto";
import { agregarFoto, borrarFoto, claveFoto, MAX_FOTOS, useFotos } from "@/lib/fotos";

export function Fotos({ proyecto: id, titulo = "Fotos", max = MAX_FOTOS }: { proyecto: string; titulo?: string; max?: number }) {
  const proyecto = claveFoto(useSlug(), id);
  const { fotos, error } = useFotos();
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const mias = fotos?.filter((f) => f.proyecto === proyecto) ?? [];
  const libres = max - mias.length;

  async function sumar(archivos: File[]) {
    setAviso(archivos.length > libres ? `Entran ${max} fotos acá: guardé las primeras ${libres}.` : "");
    setOcupado(true);
    for (const a of archivos.slice(0, libres)) {
      try {
        await agregarFoto(proyecto, a);
      } catch {
        setAviso(`No pude guardar "${a.name}". Probá con una foto JPG o PNG, o liberá espacio.`);
      }
    }
    setOcupado(false);
  }

  return (
    <section aria-labelledby={`fotos-${id}`}>
      <h2 id={`fotos-${id}`}>{titulo}</h2>
      {error && <p role="alert">Este navegador no deja guardar fotos. Probá fuera del modo privado.</p>}
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {mias.map((f, i) => (
          <li key={f.id}>
            <Imagen blob={f.blob} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-lg bg-cuero-claro object-cover" />
            <button
              type="button"
              className="boton mt-1 w-full"
              onClick={() => {
                if (confirm(`¿Borrar la foto ${i + 1}?`)) void borrarFoto(f.id);
              }}
            >
              Borrar foto {i + 1}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2">
        {mias.length} de {max} fotos
      </p>
      {libres > 0 && !error && (
        <label className="boton mt-2 has-focus-visible:outline-3 has-focus-visible:outline-hilo">
          {ocupado ? "Guardando…" : "Agregar fotos"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={ocupado || !fotos}
            onChange={(e) => {
              const lista = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (lista.length) void sumar(lista);
            }}
          />
        </label>
      )}
      <p role="status">{aviso}</p>
    </section>
  );
}
