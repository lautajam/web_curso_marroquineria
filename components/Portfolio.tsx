"use client";

import { minimo } from "@/lib/curso";
import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { useState } from "react";
import { Ilustracion } from "./Ilustraciones";
import { Imagen } from "./Imagen";

import { fecha, numeroPromedio, resumenCurso, ultimoPuntaje } from "@/lib/estado";
import { claveFoto, useFotos, type Foto } from "@/lib/fotos";
import { actualizarPreferencias, usePreferencias, useProgreso, vacio, type Progreso } from "@/lib/progreso";

function Comparar({ antes, despues }: { antes: Foto; despues: Foto }) {
  const [corte, setCorte] = useState(50);
  return (
    <section aria-labelledby="comparar" className="no-imprimir">
      <h2 id="comparar">Tu primera pieza y la última</h2>
      <div className="relative mt-3 aspect-square w-full max-w-md overflow-hidden rounded-lg bg-cuero-claro">
        <Imagen blob={despues.blob} alt="Tu pieza final" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - corte}% 0 0)` }}>
          <Imagen blob={antes.blob} alt="Tu primer proyecto" className="h-full w-full object-cover" />
        </div>
        <span className="absolute inset-y-0 w-1 -translate-x-1/2 bg-fondo" style={{ left: `${corte}%` }} />
      </div>
      <label className="mt-2 block max-w-md">
        <span className="block">Deslizá para comparar</span>
        <input type="range" min={0} max={100} value={corte} onChange={(e) => setCorte(Number(e.target.value))} className="h-11 w-full accent-hilo" />
      </label>
    </section>
  );
}

function Constancia({ p }: { p: Progreso }) {
  const { curso } = useCurso();
  const nombre = usePreferencias()?.nombre ?? "";
  const r = resumenCurso(curso, p);
  const terminado = Object.values(p.clases)
    .map((c) => c.hecha)
    .filter((x): x is string => !!x)
    .sort()
    .at(-1)!;
  return (
    <section aria-labelledby="constancia">
      <label className="no-imprimir mb-4 block max-w-sm">
        <span className="block font-bold">Tu nombre</span>
        <input className="campo" autoComplete="name" value={nombre} onChange={(e) => {
          const v = e.target.value;
          actualizarPreferencias((x) => {
            x.nombre = v;
          });
        }} />
      </label>
      <div className="rounded-lg border-4 border-dashed border-cuero-texto p-8 text-center print:break-inside-avoid">
        <h2 id="constancia" className="text-3xl">Constancia de finalización</h2>
        <p className="mx-auto mt-6 font-serif text-3xl font-bold">{nombre.trim() || "Escribí tu nombre"}</p>
        <p className="mx-auto mt-4">
          terminó el curso {curso.titulo}: {curso.datos.clases} clases, {curso.datos.horasClase} horas y {curso.datos.proyectos} proyectos, con un promedio de {numeroPromedio(r.promedio)} sobre 20.
        </p>
        <p className="mx-auto mt-4">{fecha(terminado)}</p>
        <p className="mx-auto mt-6 text-sm">Constancia personal, sin validez oficial.</p>
      </div>
      <button type="button" className="boton boton-lleno no-imprimir mt-4" onClick={() => window.print()} disabled={!nombre.trim()}>
        Imprimir constancia
      </button>
    </section>
  );
}

export function Portfolio() {
  const { curso, ruta, slug } = useCurso();
  const guardado = useProgreso();
  const p = guardado ?? vacio();
  const { fotos } = useFotos();
  const r = resumenCurso(curso, p);
  const ultima = (id: string) => fotos?.filter((f) => f.proyecto === claveFoto(slug, id)).at(-1);
  const antes = ultima(curso.proyectos[0].id);
  const despues = ultima(curso.proyectos[curso.proyectos.length - 1].id);

  return (
    <div className="space-y-10 pt-4">
      <div className="no-imprimir">
        <h1 style={{ fontSize: "clamp(2.2rem, 6vw, 3.5rem)" }}>Portfolio</h1>
        <p className="mt-2">
          {r.clases} de {curso.clases.length} clases · {r.puntuados} de {curso.proyectos.length} proyectos puntuados
          {r.puntuados > 0 && ` · promedio ${numeroPromedio(r.promedio)}`}
        </p>
        <ol className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {curso.proyectos.map((x) => {
            const foto = ultima(x.id);
            const nota = ultimoPuntaje(p, x.id);
            return (
              <li key={x.id}>
                <Link href={ruta(`/proyecto/${x.id}/`)} className="block">
                  <span className="tapete flex aspect-square items-center overflow-hidden">
                    {foto ? <Imagen blob={foto.blob} alt={`Foto de ${x.titulo}`} className="h-full w-full object-cover" /> : <Ilustracion curso={slug} id={x.id} />}
                  </span>
                  <span className="enlace mt-1 block font-bold">{x.titulo}</span>
                  <span className="block">
                    {nota === null ? "Sin puntuar" : `${nota} de 20${nota >= minimo(curso) ? "" : ", a rehacer"}`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      {antes && despues ? (
        <Comparar antes={antes} despues={despues} />
      ) : (
        <p className="no-imprimir">Para comparar, cargá una foto en tu primer proyecto y otra en el último.</p>
      )}

      {r.aprobado ? (
        <Constancia p={p} />
      ) : (
        <section className="panel no-imprimir">
          <h2>Constancia</h2>
          <p>Aparece al terminar las {curso.clases.length} clases. {curso.aprobacion}</p>
        </section>
      )}
    </div>
  );
}
