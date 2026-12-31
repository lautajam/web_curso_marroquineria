"use client";

import { useCurso } from "@/lib/contexto";
import { useState } from "react";
import { VideoYoutube } from "./VideoYoutube";

import type { Curso } from "@/lib/esquema";

const limpio = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Unidades en las que aparece cada video (clases y moldes). */
const unidadesPorVideo = (curso: Curso) =>
  Object.fromEntries(
    Object.keys(curso.videos).map((v) => [
      v,
      new Set(
        curso.clases
          .filter((c) => c.videos.includes(v) || curso.proyectos.some((p) => p.clase === c.n && p.molde?.video === v))
          .map((c) => c.unidad),
      ),
    ]),
  );

export function Recursos() {
  const { curso } = useCurso();
  const unidadesDe = unidadesPorVideo(curso);
  const [busqueda, setBusqueda] = useState("");
  const [unidad, setUnidad] = useState(0);
  const q = limpio(busqueda.trim());
  const coincide = (...textos: string[]) => !q || limpio(textos.join(" ")).includes(q);
  const glosario = unidad ? [] : curso.glosario.filter((g) => coincide(g.termino, g.definicion));
  const paginas = unidad ? [] : curso.paginas.filter((p) => coincide(p.titulo, p.sitio, p.para));
  const videos = Object.entries(curso.videos).filter(
    ([clave, v]) => (!unidad || unidadesDe[clave].has(unidad)) && coincide(v.titulo, v.canal, v.nota),
  );

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <label className="min-w-56 flex-1">
          <span className="block font-bold">Buscar</span>
          <input type="search" className="campo" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </label>
        <label>
          <span className="block font-bold">Unidad</span>
          <select className="campo" value={unidad} onChange={(e) => setUnidad(Number(e.target.value))}>
            <option value={0}>Todas</option>
            {curso.unidades.map((u) => (
              <option key={u.n} value={u.n}>
                {u.n}. {u.titulo}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-2" role="status">
        {glosario.length + paginas.length + videos.length} resultados
        {unidad > 0 && ". Por unidad se filtran los videos; el glosario y las páginas son de todo el curso."}
      </p>

      {!!glosario.length && (
        <section className="mt-6" aria-labelledby="glosario">
          <h2 id="glosario">Glosario</h2>
          <dl className="mt-2 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {glosario.map((g) => (
              <div key={g.termino} className="border-b border-linea py-2">
                <dt className="font-bold">{g.termino}</dt>
                <dd>{g.definicion}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {!!paginas.length && (
        <section className="mt-6" aria-labelledby="paginas">
          <h2 id="paginas">Páginas</h2>
          <ul className="grid gap-x-8 md:grid-cols-2 lg:grid-cols-3">
            {paginas.map((p) => (
              <li key={p.url} className="border-b border-linea py-3">
                <a className="enlace font-bold" href={p.url} target="_blank" rel="noreferrer">
                  {p.titulo}
                </a>
                <span className="block">{p.sitio}</span>
                <span className="block">{p.para}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!!videos.length && (
        <details className="mt-6" open={!!q || unidad > 0}>
          <summary className="min-h-11">
            <h2 className="inline">Videos ({videos.length})</h2>
          </summary>
          <div className="mt-3 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {videos.map(([clave, v]) => (
              <VideoYoutube key={clave} video={v} />
            ))}
          </div>
        </details>
      )}
    </>
  );
}
