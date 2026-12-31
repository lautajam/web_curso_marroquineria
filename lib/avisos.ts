import type { Slug } from "./curso";

/** Reglas de `seguridad` (por posición) que se repasan antes de ciertas clases en modo taller. */
export const AVISOS: Record<Slug, Record<number, number[]>> = {
  cuero1: { 2: [0, 1], 4: [2], 7: [3], 8: [3, 5] },
  cuero2: { 4: [1, 5], 5: [2, 3, 4], 6: [2, 3, 4], 7: [2, 3, 4], 8: [2, 3, 4], 9: [1, 6], 13: [0, 7] },
  cuero3: { 1: [0], 7: [5, 6], 17: [1, 2, 3], 18: [1, 2, 3], 19: [1, 2, 3], 28: [8] },
};

/** Curso 3: clases de máquina y las que pasan a ser a mano sin ella. */
export const CLASES_MAQUINA = [17, 18, 19];
export const CLASES_A_MANO = [21, 22, 23, 24, 25, 26, 27, 28];
