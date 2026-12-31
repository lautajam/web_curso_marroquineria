"use client";

import { SLUGS, type Slug } from "./curso";
import { reemplazarFotos, todasLasFotos, type Foto } from "./fotos";
import { CLAVES, migrar, progresoActual, reemplazar, vacio, type Progreso } from "./progreso";

type FotoTexto = Omit<Foto, "blob"> & { datos: string };
/** La versión 1 traía solo el curso 1, en "progreso". La 2 trae los tres, en "cursos". */
export type Respaldo = { app: "cuero"; version: number; fecha: string; cursos: Partial<Record<Slug, Progreso>>; fotos: FotoTexto[] };
const FORMATO = 2;

const aTexto = (blob: Blob) =>
  new Promise<string>((ok, mal) => {
    const lector = new FileReader();
    lector.onload = () => ok(lector.result as string);
    lector.onerror = () => mal(lector.error);
    lector.readAsDataURL(blob);
  });

export async function exportar(): Promise<Blob> {
  const fotos = await Promise.all(
    (await todasLasFotos()).map(async ({ blob, ...f }) => ({ ...f, datos: await aTexto(blob) })),
  );
  const cursos = Object.fromEntries(SLUGS.map((s) => [s, progresoActual(s)]));
  const respaldo: Respaldo = { app: "cuero", version: FORMATO, fecha: new Date().toISOString(), cursos, fotos };
  return new Blob([JSON.stringify(respaldo)], { type: "application/json" });
}

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

export function leerRespaldo(texto: string): Respaldo {
  let r: Respaldo & { progreso?: unknown };
  try {
    r = JSON.parse(texto);
  } catch {
    throw new Error("El archivo está incompleto o no es un .json.");
  }
  const fotoOk = (f: FotoTexto) =>
    typeof f?.id === "string" && typeof f.proyecto === "string" && typeof f.fecha === "string" && /^data:image\//.test(f.datos);
  const crudos: unknown = r?.version === 1 ? { cuero1: r.progreso } : r?.cursos;
  if (r?.app !== "cuero" || !esObjeto(crudos) || !SLUGS.some((s) => esObjeto(crudos[s])) || !Array.isArray(r.fotos) || !r.fotos.every(fotoOk))
    throw new Error("Ese archivo no es una copia de estos cursos. Elegí uno exportado desde Ajustes.");
  if (r.version > FORMATO) throw new Error("La copia es de una versión más nueva. Actualizá la página y probá de nuevo.");
  const cursos = Object.fromEntries(SLUGS.filter((s) => esObjeto(crudos[s])).map((s) => [s, migrar(crudos[s])]));
  return { app: "cuero", version: r.version, fecha: r.fecha, cursos, fotos: r.fotos };
}

/** Las fotos de los cursos 2 y 3 se guardan con el curso adelante: "cuero2/P1". */
const cursoDeFoto = (proyecto: string): Slug => SLUGS.find((s) => proyecto.startsWith(`${s}/`)) ?? "cuero1";

/** Primero las fotos (en una transacción): si fallan, no se toca nada más. Los cursos que la copia no trae quedan como están. */
export async function importar(r: Respaldo) {
  const fotos = await Promise.all(
    r.fotos.map(async ({ datos, ...f }) => ({ ...f, blob: await (await fetch(datos)).blob() })),
  );
  const quedan = (await todasLasFotos()).filter((f) => !r.cursos[cursoDeFoto(f.proyecto)]);
  await reemplazarFotos([...quedan, ...fotos]);
  for (const s of SLUGS) {
    const p = r.cursos[s];
    if (p) reemplazar(s, p);
  }
}

export async function borrarTodo() {
  await reemplazarFotos([]);
  for (const s of SLUGS) {
    reemplazar(s, vacio());
    try {
      localStorage.removeItem(`${CLAVES[s]}:roto`);
    } catch {}
  }
}

export function resumen(cursos: Partial<Record<Slug, Progreso>>, fotos: number) {
  const todos = Object.values(cursos);
  const clases = todos.flatMap((p) => Object.values(p.clases));
  const puntajes = todos.flatMap((p) => Object.values(p.proyectos)).reduce((s, x) => s + x.historial.length, 0);
  const notas = clases.filter((c) => c.nota).length;
  return `${clases.filter((c) => c.hecha).length} clases hechas, ${notas} notas, ${puntajes} puntajes y ${fotos} fotos`;
}
