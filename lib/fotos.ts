"use client";

import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { useEffect, useState } from "react";

export type Foto = { id: string; proyecto: string; fecha: string; blob: Blob };
export const MAX_FOTOS = 6;
/** Las fotos del curso 1 quedan como estaban; las demás llevan el curso adelante. */
export const claveFoto = (slug: string, id: string) => (slug === "cuero1" ? id : `${slug}/${id}`);
const LADO = 1600;

interface Base extends DBSchema {
  fotos: { key: string; value: Foto };
}

let base: Promise<IDBPDatabase<Base>> | null = null;
function db() {
  base ??= openDB<Base>("cuero-fotos", 1, {
    upgrade: (d) => void d.createObjectStore("fotos", { keyPath: "id" }),
  }).catch((e) => {
    base = null;
    throw e;
  });
  return base;
}

const oyentes = new Set<() => void>();
const canal = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("cuero-fotos");
canal?.addEventListener("message", () => oyentes.forEach((f) => f()));
function avisar() {
  oyentes.forEach((f) => f());
  canal?.postMessage(1);
}

export async function todasLasFotos(): Promise<Foto[]> {
  const lista = await (await db()).getAll("fotos");
  return lista.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

async function achicar(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, LADO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  return new Promise((ok, mal) =>
    lienzo.toBlob((b) => (b ? ok(b) : mal(new Error("No se pudo convertir la imagen"))), "image/jpeg", 0.85),
  );
}

export async function agregarFoto(proyecto: string, archivo: File) {
  const blob = await achicar(archivo);
  await (await db()).put("fotos", { id: crypto.randomUUID(), proyecto, fecha: new Date().toISOString(), blob });
  avisar();
}

export async function borrarFoto(id: string) {
  await (await db()).delete("fotos", id);
  avisar();
}

/** Cambia todas las fotos en una sola transacción: o quedan las nuevas o quedan las de antes. */
export async function reemplazarFotos(fotos: Foto[]) {
  const tx = (await db()).transaction("fotos", "readwrite");
  await Promise.all([tx.store.clear(), ...fotos.map((f) => tx.store.put(f)), tx.done]);
  avisar();
}

/** null mientras carga. */
export function useFotos(): { fotos: Foto[] | null; error: boolean } {
  const [estado, setEstado] = useState<{ fotos: Foto[] | null; error: boolean }>({ fotos: null, error: false });
  useEffect(() => {
    let activo = true;
    const cargar = () =>
      todasLasFotos().then(
        (fotos) => activo && setEstado({ fotos, error: false }),
        () => activo && setEstado({ fotos: [], error: true }),
      );
    void cargar();
    oyentes.add(cargar);
    return () => {
      activo = false;
      oyentes.delete(cargar);
    };
  }, []);
  return estado;
}
