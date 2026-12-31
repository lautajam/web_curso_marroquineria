import type { Metadata } from "next";
import Link from "next/link";
import { CalculadoraCinturon, CalculadoraTrenza } from "@/components/Calculadoras";
import { Fotos } from "@/components/Fotos";
import { Ilustracion } from "@/components/Ilustraciones";
import { DisenadorTachas, TableroSerie } from "@/components/Propias";
import { ListaDeControl, NotasDeDiseno } from "@/components/ProyectoAlumno";
import { Rubrica } from "@/components/Rubrica";
import { Portada } from "@/components/Taller";
import { VideoYoutube } from "@/components/VideoYoutube";
import { CURSOS, esSlug } from "@/lib/curso";
import { moldesLocales } from "@/lib/moldes";
import { cursoDe } from "@/lib/pagina";

type Props = { params: Promise<{ curso: string; id: string }> };

export const dynamicParams = false;

export const generateStaticParams = ({ params }: { params: { curso: string } }) =>
  esSlug(params.curso) ? CURSOS[params.curso].proyectos.map((p) => ({ id: p.id })) : [];

async function datos(params: Props["params"]) {
  const { slug, curso } = await cursoDe(params);
  const { id } = await params;
  return { slug, curso, x: curso.proyectos.find((p) => p.id === id)! };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await datos(params)).x.titulo };
}

export default async function Pagina({ params }: Props) {
  const { slug, curso, x } = await datos(params);
  const m = x.molde;
  const locales = moldesLocales(slug, x.id);
  const clave = `${slug}.${x.id}`;
  return (
    <article>
      <Portada titulo={x.titulo} arte={<Ilustracion curso={slug} id={x.id} />}>
        <p>Cuero: {x.cuero}</p>
        <Link className="boton boton-sobre mt-4" href={`/${slug}/clase/${x.clase}/`}>
          Se hace en la clase {x.clase}
        </Link>
      </Portada>
      <div className="contenedor space-y-10 pt-10">
        {m && (
          <>
            <section aria-labelledby="molde" className="panel">
              <h2 id="molde">Molde</h2>
              <p className="mt-2 font-bold">
                {m.titulo}, de {m.autor}
              </p>
              <p>Cuero: {m.cuero}</p>
              {m.papel && <p>Papel: {m.papel}</p>}
              <p>{m.nota}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {locales.map((l) => (
                  <a key={l.href} className="boton boton-lleno" href={l.href} target="_blank" rel="noreferrer">
                    {l.texto}
                  </a>
                ))}
                <a className={`boton ${locales.length ? "" : "boton-lleno"}`} href={m.url} target="_blank" rel="noreferrer">
                  Abrir la página del autor
                </a>
              </div>
              {curso.videos[m.video] && (
                <div className="mt-5">
                  <VideoYoutube video={curso.videos[m.video]} />
                </div>
              )}
            </section>
            <ListaDeControl id={x.id} />
          </>
        )}

        {(clave === "cuero1.P6" || clave === "cuero2.P1") && (
          <section aria-labelledby="calc">
            <h2 id="calc" className="mb-3">
              Calculá la tira
            </h2>
            <CalculadoraCinturon />
          </section>
        )}
        {clave === "cuero2.P1" && (
          <section aria-labelledby="disenador">
            <h2 id="disenador" className="no-imprimir mb-3">
              Diseñá las tachas
            </h2>
            <DisenadorTachas />
          </section>
        )}
        {clave === "cuero3.P2" && (
          <section aria-labelledby="calc">
            <h2 id="calc" className="mb-3">
              Calculá los tientos
            </h2>
            <CalculadoraTrenza />
          </section>
        )}
        {clave === "cuero3.P6" && (
          <>
            <TableroSerie />
            <Link className="boton" href={`/${slug}/fichas/`}>
              Abrir la ficha técnica
            </Link>
          </>
        )}
        {(clave === "cuero1.P7" || clave === "cuero2.P7") && <NotasDeDiseno id={x.id} />}

        <Fotos proyecto={x.id} titulo={clave === "cuero1.P7" ? "Fotos del plano y de la pieza" : "Fotos"} />
        <Rubrica id={x.id} />
      </div>
    </article>
  );
}
