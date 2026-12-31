// Solo servidor: el curso de una página según su dirección.
import { notFound } from "next/navigation";
import { CURSOS, esSlug, type Slug } from "./curso";

export type Params = { params: Promise<{ curso: string }> };

export async function cursoDe(params: Promise<{ curso: string }>, solo?: Slug) {
  const { curso } = await params;
  if (!esSlug(curso) || (solo && curso !== solo)) notFound();
  return { slug: curso, curso: CURSOS[curso] };
}
