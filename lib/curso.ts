import cuero1 from "@/content/cuero1.json";
import cuero2 from "@/content/cuero2.json";
import cuero3 from "@/content/cuero3.json";
import type { Curso } from "./esquema";

// La validación está en lib/validar.ts, así zod no viaja al navegador.
export type Slug = "cuero1" | "cuero2" | "cuero3";
/** En orden: cada curso se abre al aprobar todos los anteriores. */
export const SLUGS: Slug[] = ["cuero1", "cuero2", "cuero3"];

export const CURSOS: Record<Slug, Curso> = {
  cuero1: cuero1 as unknown as Curso,
  cuero2: cuero2 as unknown as Curso,
  cuero3: cuero3 as unknown as Curso,
};

export const NIVEL: Record<Slug, string> = { cuero1: "Inicial", cuero2: "Intermedio", cuero3: "Avanzado" };
export const CUADERNILLO: Record<Slug, string> = {
  cuero1: "/cuadernillo-de-practicas.pdf",
  cuero2: "/cuadernillo-curso-2.pdf",
  cuero3: "/cuadernillo-curso-3.pdf",
};

export type Clase = Curso["clases"][number];
export type Proyecto = Curso["proyectos"][number];
export type Video = Curso["videos"][string];

/** Puntaje para aprobar (el curso 1 no lo trae en `datos`: es 12). */
export const minimo = (c: Curso) => c.datos.minimo ?? 12;

export const esSlug = (s: string): s is Slug => (SLUGS as string[]).includes(s);
