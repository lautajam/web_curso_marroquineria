import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Candado } from "@/components/Candado";
import { BarraInferior, Encabezado } from "@/components/Navegacion";
import { CursoProvider } from "@/lib/contexto";
import { CURSOS, esSlug, SLUGS } from "@/lib/curso";

type Props = { params: Promise<{ curso: string }>; children: React.ReactNode };

export const dynamicParams = false;

export const generateStaticParams = () => SLUGS.map((curso) => ({ curso }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { curso } = await params;
  if (!esSlug(curso)) return {};
  const c = CURSOS[curso];
  return { title: { default: c.titulo, template: `%s · ${c.titulo}` }, description: c.subtitulo };
}

export default async function LayoutCurso({ params, children }: Props) {
  const { curso } = await params;
  if (!esSlug(curso)) notFound();
  return (
    <CursoProvider slug={curso}>
      <div data-curso={curso} className="min-h-screen bg-fondo text-tinta">
        <Encabezado />
        <main id="contenido" className="pb-12">
          <Candado>{children}</Candado>
        </main>
        <BarraInferior />
      </div>
    </CursoProvider>
  );
}
