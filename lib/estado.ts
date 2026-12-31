import { CURSOS, minimo, SLUGS, type Slug } from "./curso";
import type { Curso } from "./esquema";
import type { Progreso, Puntaje } from "./progreso";

export type EstadoClase = "sin empezar" | "en curso" | "hecha";

export function estadoClase(p: Progreso, n: number): EstadoClase {
  const c = p.clases[n];
  if (c?.hecha) return "hecha";
  return c?.iniciada ? "en curso" : "sin empezar";
}

export const hechas = (curso: Curso, p: Progreso) => curso.clases.filter((c) => p.clases[c.n]?.hecha).map((c) => c.n);

/** La clase en curso más reciente; si no hay, la primera sin hacer. */
export function proximaClase(curso: Curso, p: Progreso): number | null {
  if (p.ultima && estadoClase(p, p.ultima) === "en curso") return p.ultima;
  return curso.clases.find((c) => !p.clases[c.n]?.hecha)?.n ?? null;
}

export function ultimaHecha(curso: Curso, p: Progreso): number | null {
  const lista = hechas(curso, p).sort((a, b) => p.clases[b].hecha!.localeCompare(p.clases[a].hecha!) || b - a);
  return lista[0] ?? null;
}

export const empezo = (p: Progreso) => Object.keys(p.clases).length > 0;

export const total = (x: Puntaje) => x.puntos.reduce((s, n) => s + n, 0);

export function ultimoPuntaje(p: Progreso, id: string): number | null {
  const h = p.proyectos[id]?.historial;
  return h?.length ? total(h[h.length - 1]) : null;
}

export function resumenCurso(curso: Curso, p: Progreso) {
  const puntajes = curso.proyectos.map((x) => ultimoPuntaje(p, x.id));
  const puntuados = puntajes.filter((x): x is number => x !== null);
  const promedio = puntuados.length ? puntuados.reduce((s, n) => s + n, 0) / puntuados.length : 0;
  const clases = hechas(curso, p).length;
  return {
    clases,
    puntuados: puntuados.length,
    promedio,
    aprobado: clases === curso.clases.length && puntuados.length === curso.proyectos.length && promedio >= minimo(curso),
  };
}

/** Los cursos anteriores que todavía no están aprobados. */
export function pendientesDe(slug: Slug, avances: Record<Slug, Progreso>): Slug[] {
  return SLUGS.slice(0, SLUGS.indexOf(slug)).filter((s) => !resumenCurso(CURSOS[s], avances[s]).aprobado);
}

/** El primer curso anterior que todavía no está aprobado, o null si está abierto. */
export function bloqueadoPor(slug: Slug, avances: Record<Slug, Progreso>): Slug | null {
  return pendientesDe(slug, avances)[0] ?? null;
}

export function estadoKit(p: Progreso, item: Curso["kit"][number]) {
  const guardado = p.kit[item.item];
  const inicial = item.estado === "lo tengo" ? item.estado : item.estado.startsWith("buscar") ? "buscar en casa" : "comprar";
  return {
    estado: guardado?.estado ?? inicial,
    precio: guardado && guardado.precio !== undefined ? guardado.precio : item.precioVisto,
  };
}

export const pesos = (x: number) => "$" + x.toLocaleString("es-AR", { maximumFractionDigits: 2 });
export const fecha = (iso: string) => new Date(iso).toLocaleDateString("es-AR");
export const numeroPromedio = (x: number) => x.toLocaleString("es-AR", { maximumFractionDigits: 1 });
