"use client";

import { createContext, useContext, useMemo } from "react";
import { CURSOS, type Slug } from "./curso";

const Contexto = createContext<Slug>("cuero1");

export function CursoProvider({ slug, children }: { slug: Slug; children: React.ReactNode }) {
  return <Contexto.Provider value={slug}>{children}</Contexto.Provider>;
}

export const useSlug = () => useContext(Contexto);

/** El curso de la página actual y cómo armar sus direcciones. */
export function useCurso() {
  const slug = useSlug();
  return useMemo(() => ({ slug, curso: CURSOS[slug], ruta: (p: string) => `/${slug}${p}` }), [slug]);
}
