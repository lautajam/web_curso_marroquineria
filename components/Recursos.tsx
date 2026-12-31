"use client";

import { useCurso } from "@/lib/contexto";
import { useState } from "react";
import { Lados } from "./Lados";
import { VideoYoutube } from "./VideoYoutube";
import { Icono } from "./Taller";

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

export function Recursos({ cuadernillo }: { cuadernillo: string }) {
  const { curso } = useCurso();
  const unidadesDe = unidadesPorVideo(curso);
  const [busqueda, setBusqueda] = useState("");
  const [unidad, setUnidad] = useState(0);
  const [pagina, setPagina] = useState(0);
  const q = limpio(busqueda.trim());
  const coincide = (...textos: string[]) => !q || limpio(textos.join(" ")).includes(q);
  const glosario = curso.glosario.filter((g) => coincide(g.termino, g.definicion));
  const paginas = curso.paginas.filter((p) => coincide(p.titulo, p.sitio, p.para));
  const videos = Object.entries(curso.videos).filter(
    ([clave, v]) => (!unidad || unidadesDe[clave].has(unidad)) && coincide(v.titulo, v.canal, v.nota),
  );

  const porPagina = 6;
  const paginasDeVideos = Math.max(1, Math.ceil(videos.length / porPagina));
  const hoja = Math.min(pagina, paginasDeVideos - 1);
  const nada = <p className="text-suave">No hay resultados para “{busqueda}”.</p>;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input type="search" className="campo min-w-56 flex-1" aria-label="Buscar en el glosario, las páginas y los videos" placeholder="Buscar en el glosario, las páginas y los videos" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <a className="boton boton-lleno" href={cuadernillo} download>
          Descargar el cuadernillo
        </a>
      </div>
      <Lados
        nombre="Tipo de recurso"
        lados={[
          {
            id: "glosario",
            titulo: "Glosario",
            detalle: `${glosario.length} palabras`,
            marca: "Aa",
            cuerpo: glosario.length ? (
              <dl className="grid content-start gap-x-3 gap-y-1.5 md:grid-cols-2">
                {glosario.map((g) => (
                  <div key={g.termino} className="rounded-lg border-l-4 border-cuero bg-papel px-3 py-1 text-sm leading-tight">
                    <dt className="font-bold">{g.termino}</dt>
                    <dd className="text-suave">{g.definicion}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              nada
            ),
          },
          {
            id: "paginas",
            titulo: "Páginas",
            detalle: `${paginas.length} sitios`,
            marca: <Icono d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />,
            cuerpo: paginas.length ? (
              <ul className="grid content-start gap-2 md:grid-cols-2">
                {paginas.map((p) => (
                  <li key={p.url} className="flex max-w-none items-center gap-3 rounded-xl border border-linea px-3 py-1 text-sm leading-tight">
                    <span aria-hidden="true" className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-papel font-serif text-lg font-bold text-cuero-texto">
                      {p.titulo.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                    <a className="enlace block truncate" href={p.url} target="_blank" rel="noreferrer" title={p.titulo}>
                      {p.titulo}
                    </a>
                    <span className="line-clamp-1 text-suave" title={`${p.sitio}. ${p.para}`}>
                      {p.sitio}. {p.para}
                    </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              nada
            ),
          },
          {
            id: "videos",
            titulo: "Videos",
            detalle: `${videos.length} videos`,
            marca: <Icono d="M8 5v14l11-7z" />,
            cuerpo: (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <select
                    className="campo w-auto!"
                    aria-label="Unidad"
                    value={unidad}
                    onChange={(e) => {
                      setUnidad(Number(e.target.value));
                      setPagina(0);
                    }}
                  >
                    <option value={0}>Todas las unidades</option>
                    {curso.unidades.map((u) => (
                      <option key={u.n} value={u.n}>
                        {u.n}. {u.titulo}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2">
                    <button type="button" className="boton" aria-label="Videos anteriores" disabled={hoja === 0} onClick={() => setPagina(hoja - 1)}>
                      ←
                    </button>
                    <span className="text-sm text-suave">
                      {hoja + 1} de {paginasDeVideos}
                    </span>
                    <button type="button" className="boton" aria-label="Videos siguientes" disabled={hoja >= paginasDeVideos - 1} onClick={() => setPagina(hoja + 1)}>
                      →
                    </button>
                  </div>
                </div>
                {videos.length ? (
                  <div className="grid gap-x-5 gap-y-3 md:grid-cols-2">
                    {videos.slice(hoja * porPagina, (hoja + 1) * porPagina).map(([clave, v]) => (
                      <VideoYoutube key={clave} video={v} fila="grande" />
                    ))}
                  </div>
                ) : (
                  nada
                )}
              </>
            ),
          },
        ]}
      />
    </>
  );
}
