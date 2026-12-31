import type { Metadata } from "next";
import { Cuestionario } from "@/components/Cuestionario";
import { Portada } from "@/components/Taller";
import { CURSOS, esSlug } from "@/lib/curso";
import { cursoDe } from "@/lib/pagina";

type Props = { params: Promise<{ curso: string; unidad: string }> };

export const dynamicParams = false;

export const generateStaticParams = ({ params }: { params: { curso: string } }) =>
  esSlug(params.curso) ? CURSOS[params.curso].quiz.map((q) => ({ unidad: String(q.unidad) })) : [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Cuestionario de la unidad ${(await params).unidad}` };
}

export default async function Pagina({ params }: Props) {
  const { curso } = await cursoDe(params);
  const n = Number((await params).unidad);
  return (
    <>
      <Portada angosta titulo={curso.unidades[n - 1].titulo}>
        <p>Cuestionario de la unidad {n}</p>
      </Portada>
      <div className="contenedor max-w-3xl pt-8">
        <Cuestionario key={n} unidad={n} />
      </div>
    </>
  );
}
