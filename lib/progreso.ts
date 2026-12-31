"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { useSlug } from "./contexto";
import { SLUGS, type Slug } from "./curso";

/** El curso 1 conserva su clave de siempre: su avance no se toca. */
export const CLAVES: Record<Slug, string> = { cuero1: "cuero:v1", cuero2: "cuero2:v1", cuero3: "cuero3:v1" };
export const VERSION = 1;

export type Tema = "sistema" | "claro" | "oscuro";
export type EstadoKit = "comprar" | "buscar en casa" | "lo tengo";

export type AvanceClase = {
  iniciada: boolean;
  hecha: string | null;
  modo: "completa" | "taller";
  paso: number;
  materiales: number[];
  nota: string;
  tareaHecha: boolean;
  /** Cronómetro: tiempo ya contado y, si está corriendo, la marca de arranque. */
  crono: { acumulado: number; desde: number | null };
};

export type Puntaje = { fecha: string; puntos: number[] };
export type AvanceProyecto = { control: number[]; historial: Puntaje[]; notas: string; medidas: string };

// Curso 2
export type Muestra = { id: string; tintura: string; manos: string; humedecida: boolean; destine: boolean };
export type DisenoTachas = { largo: string; separacion: string; patron: "linea" | "zigzag"; hebilla: string; agujeros: string };
export type PruebaMecanismo = { id: string; cintas: string; luz: string; cambio: boolean };
// Curso 3
export type PruebaMaquina = { id: string; capas: string; aguja: string; hilo: string; tension: string; largo: string; receta: boolean };
export type Pieza = { id: string; pieza: string; cantidad: string; ancho: string; alto: string; cuero: string; minutos: string };
export type Ficha = { id: string; nombre: string; piezas: Pieza[] };
export type Crono = { acumulado: number; desde: number | null };
export type Serie = { hechas: string[]; crono: Record<string, Crono>; calidad: Record<string, boolean> };

export type Progreso = {
  version: number;
  nombre: string;
  dias: number[];
  tema: Tema;
  sonido: boolean;
  cuadernillo: boolean;
  ultima: number | null;
  clases: Record<string, AvanceClase>;
  proyectos: Record<string, AvanceProyecto>;
  kit: Record<string, { estado?: EstadoKit; precio?: number | null }>;
  cuestionarios: Record<string, { aciertos: number; total: number; fecha: string }>;
  muestras: Muestra[];
  tachas: DisenoTachas;
  mecanismo: PruebaMecanismo[];
  factor: string;
  sinMaquina: boolean;
  maquina: PruebaMaquina[];
  fichas: Ficha[];
  serie: Serie;
};

export const claseVacia = (): AvanceClase => ({
  iniciada: false,
  hecha: null,
  modo: "completa",
  paso: 0,
  materiales: [],
  nota: "",
  tareaHecha: false,
  crono: { acumulado: 0, desde: null },
});

export const proyectoVacio = (): AvanceProyecto => ({ control: [], historial: [], notas: "", medidas: "" });

export const vacio = (): Progreso => ({
  version: VERSION,
  nombre: "",
  dias: [],
  tema: "sistema",
  sonido: true,
  cuadernillo: false,
  ultima: null,
  clases: {},
  proyectos: {},
  kit: {},
  cuestionarios: {},
  muestras: [],
  tachas: { largo: "", separacion: "", patron: "linea", hebilla: "", agujeros: "" },
  mecanismo: [],
  factor: "",
  sinMaquina: false,
  maquina: [],
  fichas: [],
  serie: { hechas: [], crono: {}, calidad: {} },
});

const esObjeto = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);

const lista = <T>(x: unknown): T[] => (Array.isArray(x) ? (x.filter((v) => v !== null && v !== undefined) as T[]) : []);
const texto = (x: unknown) => (typeof x === "string" ? x : "");

function mapa<T extends object>(x: unknown, base: () => T): Record<string, T> {
  if (!esObjeto(x)) return {};
  return Object.fromEntries(
    Object.entries(x)
      .filter(([, v]) => esObjeto(v))
      .map(([k, v]) => [k, { ...base(), ...(v as object) }]),
  );
}

/** Completa lo que falte en datos viejos o importados. Nunca descarta campos conocidos. */
export function migrar(crudo: unknown): Progreso {
  const base = vacio();
  if (!esObjeto(crudo)) return base;
  const d = crudo as Partial<Progreso>;
  const serie = esObjeto(d.serie) ? (d.serie as Partial<Serie>) : {};
  return {
    ...base,
    ...d,
    version: VERSION,
    nombre: texto(d.nombre),
    dias: lista(d.dias),
    clases: mapa(d.clases, claseVacia),
    proyectos: mapa(d.proyectos, proyectoVacio),
    kit: mapa(d.kit, () => ({})),
    cuestionarios: mapa(d.cuestionarios, () => ({ aciertos: 0, total: 0, fecha: "" })),
    muestras: lista(d.muestras),
    tachas: { ...base.tachas, ...(esObjeto(d.tachas) ? d.tachas : {}) },
    mecanismo: lista(d.mecanismo),
    factor: texto(d.factor),
    sinMaquina: d.sinMaquina === true,
    maquina: lista(d.maquina),
    fichas: lista<Ficha>(d.fichas).map((f) => ({ ...f, piezas: lista<Pieza>(f.piezas) })),
    serie: { hechas: lista(serie.hechas), crono: serie.crono ?? {}, calidad: serie.calidad ?? {} },
  };
}

const cache: Partial<Record<Slug, Progreso>> = {};
let errorGuardado = false;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

function leer(slug: Slug): Progreso {
  const clave = CLAVES[slug];
  let crudo: string | null = null;
  try {
    crudo = localStorage.getItem(clave);
    return migrar(crudo ? JSON.parse(crudo) : null);
  } catch {
    // Datos ilegibles: se guarda una copia antes de que algo los pise.
    try {
      if (crudo) localStorage.setItem(`${clave}:roto`, crudo);
    } catch {}
    errorGuardado = true;
    return cache[slug] ?? vacio();
  }
}

export function progresoActual(slug: Slug): Progreso {
  return (cache[slug] ??= leer(slug));
}

function escribir(slug: Slug, p: Progreso) {
  cache[slug] = p;
  try {
    localStorage.setItem(CLAVES[slug], JSON.stringify(p));
    errorGuardado = false;
  } catch {
    errorGuardado = true;
  }
  avisar();
}

export function actualizarEn(slug: Slug, cambio: (p: Progreso) => void) {
  // Se relee antes de cambiar para no pisar lo que hizo otra pestaña.
  const p = errorGuardado ? structuredClone(progresoActual(slug)) : leer(slug);
  cambio(p);
  escribir(slug, p);
}

export const reemplazar = (slug: Slug, p: Progreso) => escribir(slug, migrar(p));

/** Nombre, días, tema y sonido valen para los tres cursos: se guardan con el curso 1. */
export const actualizarPreferencias = (cambio: (p: Progreso) => void) => actualizarEn("cuero1", cambio);

/** Acciones de escritura del curso de la página. */
export function useAcciones() {
  const slug = useSlug();
  return useMemo(() => {
    const actualizar = (cambio: (p: Progreso) => void) => actualizarEn(slug, cambio);
    return {
      actualizar,
      actualizarClase: (n: number, cambio: (c: AvanceClase) => void) =>
        actualizar((p) => {
          const c = p.clases[n] ?? claseVacia();
          cambio(c);
          c.iniciada = true;
          p.clases[n] = c;
          p.ultima = n;
        }),
      actualizarProyecto: (id: string, cambio: (x: AvanceProyecto) => void) =>
        actualizar((p) => {
          const x = p.proyectos[id] ?? proyectoVacio();
          cambio(x);
          p.proyectos[id] = x;
        }),
    };
  }, [slug]);
}

function suscribir(f: () => void) {
  oyentes.add(f);
  const alCambiar = (e: StorageEvent) => {
    for (const s of SLUGS) if (e.key === CLAVES[s] || e.key === null) cache[s] = leer(s);
    avisar();
  };
  window.addEventListener("storage", alCambiar);
  return () => {
    oyentes.delete(f);
    window.removeEventListener("storage", alCambiar);
  };
}

/** Avance del curso indicado, o del de la página. Null en el servidor y durante la hidratación. */
export function useProgreso(otro?: Slug): Progreso | null {
  const actual = useSlug();
  const slug = otro ?? actual;
  const foto = useCallback(() => progresoActual(slug), [slug]);
  return useSyncExternalStore(suscribir, foto, () => null);
}

export const usePreferencias = () => useProgreso("cuero1");

export function useErrorGuardado(): boolean {
  return useSyncExternalStore(
    suscribir,
    () => errorGuardado,
    () => false,
  );
}
