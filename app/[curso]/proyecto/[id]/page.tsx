import type { Metadata } from "next";
import Link from "next/link";
import { CalculadoraCinturon, CalculadoraTrenza } from "@/components/Calculadoras";
import { Fotos } from "@/components/Fotos";
import { Ilustracion } from "@/components/Ilustraciones";
import { Lados, type Lado } from "@/components/Lados";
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
  const lados: Lado[] = [];
  if (m)
    lados.push({
      id: "molde",
      titulo: "Molde",
      detalle: m.autor,
      cuerpo: (
        <>
          <div className="grid items-start gap-4 md:grid-cols-[3fr_2fr]">
            <div>
              <h2>Molde</h2>
              <p className="mt-1 font-bold">
                {m.titulo}, de {m.autor}
              </p>
              <p className="text-sm">Cuero: {m.cuero}</p>
              {m.papel && <p className="text-sm">Papel: {m.papel}</p>}
              <p className="text-sm text-suave">{m.nota}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {locales.map((l) => (
                  <a key={l.href} className="boton boton-lleno text-sm" href={l.href} target="_blank" rel="noreferrer">
                    {l.texto}
                  </a>
                ))}
                <a className={`boton text-sm ${locales.length ? "" : "boton-lleno"}`} href={m.url} target="_blank" rel="noreferrer">
                  Página del autor
                </a>
              </div>
            </div>
            {curso.videos[m.video] && <VideoYoutube video={curso.videos[m.video]} compacto />}
          </div>
        </>
      ),
    });
  if (m) lados.push({ id: "control", titulo: "Antes de cortar", cuerpo: <ListaDeControl id={x.id} /> });
  if (clave === "cuero1.P6" || clave === "cuero2.P1") lados.push({ id: "tira", titulo: "Calculá la tira", cuerpo: <CalculadoraCinturon /> });
  if (clave === "cuero2.P1") lados.push({ id: "tachas", titulo: "Diseñá las tachas", cuerpo: <DisenadorTachas dentro /> });
  if (clave === "cuero3.P2") lados.push({ id: "tientos", titulo: "Calculá los tientos", cuerpo: <CalculadoraTrenza /> });
  if (clave === "cuero3.P6")
    lados.push({
      id: "serie",
      titulo: "Tablero de la serie",
      cuerpo: (
        <div className="relative">
          <TableroSerie />
          <Link className="boton text-sm sm:absolute sm:top-0 sm:right-0" href={`/${slug}/fichas/`}>
            Abrir la ficha técnica
          </Link>
        </div>
      ),
    });
  if (clave === "cuero1.P7" || clave === "cuero2.P7") lados.push({ id: "plano", titulo: "Tu plano", cuerpo: <NotasDeDiseno id={x.id} /> });
  lados.push({ id: "fotos", titulo: "Fotos", cuerpo: <Fotos proyecto={x.id} titulo={clave === "cuero1.P7" ? "Fotos del plano y de la pieza" : "Fotos"} /> });
  lados.push({ id: "rubrica", titulo: "Rúbrica", detalle: "Puntuá tu pieza", cuerpo: <Rubrica id={x.id} /> });

  return (
    <article>
      <Portada titulo={x.titulo} arte={<Ilustracion curso={slug} id={x.id} />}>
        <p>Cuero: {x.cuero}</p>
        <Link className="boton boton-sobre mt-3" href={`/${slug}/clase/${x.clase}/`}>
          Se hace en la clase {x.clase}
        </Link>
      </Portada>
      <div className="contenedor pt-4">
        <Lados nombre="Partes del proyecto" lados={lados} />
      </div>
    </article>
  );
}
