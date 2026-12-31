import type { Metadata } from "next";
import { VistaClase } from "@/components/VistaClase";
import { cursoDe } from "@/lib/pagina";
import { CURSOS, esSlug } from "@/lib/curso";

type Props = { params: Promise<{ curso: string; n: string }> };

export const dynamicParams = false;

export const generateStaticParams = ({ params }: { params: { curso: string } }) =>
  esSlug(params.curso) ? CURSOS[params.curso].clases.map((c) => ({ n: String(c.n) })) : [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { curso } = await cursoDe(params);
  const c = curso.clases[Number((await params).n) - 1];
  return { title: `Clase ${c.n}: ${c.titulo}` };
}

export default async function Pagina({ params }: Props) {
  const n = Number((await params).n);
  // key: al pasar de clase se reinicia el estado de la pantalla.
  return <VistaClase key={n} n={n} />;
}
