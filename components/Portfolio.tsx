"use client";

import { minimo } from "@/lib/curso";
import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { useState } from "react";
import { Ilustracion } from "./Ilustraciones";
import { Imagen } from "./Imagen";
import { Lados } from "./Lados";
import { Icono, Portada } from "./Taller";

import { fecha, numeroPromedio, resumenCurso, ultimoPuntaje } from "@/lib/estado";
import { claveFoto, useFotos, type Foto } from "@/lib/fotos";
import { actualizarPreferencias, usePreferencias, useProgreso, vacio, type Progreso } from "@/lib/progreso";

function Comparar({ antes, despues }: { antes: Foto; despues: Foto }) {
  const [corte, setCorte] = useState(50);
  return (
    <section aria-labelledby="comparar" className="no-imprimir">
      <h2 id="comparar">Tu primera pieza y la última</h2>
      <div className="relative mt-2 aspect-square w-full max-w-64 overflow-hidden rounded-lg bg-cuero-claro">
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
      <label className="no-imprimir mb-3 block max-w-sm">
        <span className="block font-bold">Tu nombre</span>
        <input className="campo" autoComplete="name" value={nombre} onChange={(e) => {
          const v = e.target.value;
          actualizarPreferencias((x) => {
            x.nombre = v;
          });
        }} />
      </label>
      <div className="rounded-lg border-4 border-dashed border-cuero-texto p-4 text-center print:break-inside-avoid">
        <h2 id="constancia">Constancia de finalización</h2>
        <p className="mx-auto mt-2 font-serif text-2xl font-bold">{nombre.trim() || "Escribí tu nombre"}</p>
        <p className="mx-auto mt-2">
          terminó el curso {curso.titulo}: {curso.datos.clases} clases, {curso.datos.horasClase} horas y {curso.datos.proyectos} proyectos, con un promedio de {numeroPromedio(r.promedio)} sobre 20.
        </p>
        <p className="mx-auto mt-2">{fecha(terminado)}</p>
        <p className="mx-auto mt-2 text-sm">Constancia personal, sin validez oficial.</p>
      </div>
      <button type="button" className="boton boton-lleno no-imprimir mt-3" onClick={() => window.print()} disabled={!nombre.trim()}>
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
    <>
    <Portada titulo="Portfolio">
        <p>
          {r.clases} de {curso.clases.length} clases · {r.puntuados} de {curso.proyectos.length} proyectos puntuados
          {r.puntuados > 0 && ` · promedio ${numeroPromedio(r.promedio)}`}
        </p>
    </Portada>
    <div className="contenedor pt-4">
      <Lados
        nombre="Partes del portfolio"
        lados={[
          {
            id: "piezas",
            titulo: "Tus piezas",
            detalle: `${r.puntuados} de ${curso.proyectos.length} puntuadas`,
            marca: <Icono d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
            cuerpo: (
              <ol className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:h-full lg:grid-rows-2">
                {curso.proyectos.map((x) => {
                  const foto = ultima(x.id);
                  const nota = ultimoPuntaje(p, x.id);
                  return (
                    <li key={x.id} className="flex min-h-0 max-w-none">
                      <Link href={ruta(`/proyecto/${x.id}/`)} className="flex w-full flex-col rounded-xl border border-linea p-2 hover:border-cuero">
                        <span className="tapete flex h-28 items-center justify-center overflow-hidden lg:h-auto lg:min-h-0 lg:flex-1">
                          {foto ? <Imagen blob={foto.blob} alt={`Foto de ${x.titulo}`} className="h-full w-full object-cover" /> : <span className="block w-32"><Ilustracion curso={slug} id={x.id} /></span>}
                        </span>
                        <span className="mt-1 block truncate font-bold" title={x.titulo}>{x.titulo}</span>
                        <span className="block text-sm text-suave">{nota === null ? "Sin puntuar" : `${nota} de 20${nota >= minimo(curso) ? "" : ", a rehacer"}`}</span>
                      </Link>
                    </li>
                  );
                })}
                <li className={`flex max-w-none flex-col items-center justify-center rounded-xl bg-papel p-2 text-center ${curso.proyectos.length % 4 === 2 ? "md:col-span-2" : ""}`}>
                  <span className="font-serif text-4xl font-bold text-cuero-texto">{r.puntuados ? numeroPromedio(r.promedio) : "—"}</span>
                  <span className="font-bold">Promedio</span>
                  <span className="text-sm text-suave">Se aprueba con {minimo(curso)} de 20</span>
                </li>
              </ol>
            ),
          },
          {
            id: "comparar",
            titulo: "Antes y después",
            detalle: antes && despues ? "Para comparar" : "Faltan fotos",
            marca: <Icono d="M12 4v16M4 6h5M4 18h5M4 6v12M15 6h5v12h-5" />,
            cuerpo:
              antes && despues ? (
                <Comparar antes={antes} despues={despues} />
              ) : (
                <>
                  <h2>Tu primera pieza y la última</h2>
                  <p className="mt-1 text-suave">Para comparar, cargá una foto en cada una.</p>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    {[curso.proyectos[0], curso.proyectos[curso.proyectos.length - 1]].map((x) => (
                      <Link key={x.id} href={ruta(`/proyecto/${x.id}/`)} className="tapete flex flex-col items-center gap-2 border border-linea p-4 hover:border-cuero">
                        <span className="block w-40">
                          <Ilustracion curso={slug} id={x.id} />
                        </span>
                        <span className="font-bold">{x.titulo}</span>
                        <span className="text-sm text-suave">{ultima(x.id) ? "Ya tiene foto" : "Cargar foto"}</span>
                      </Link>
                    ))}
                  </div>
                </>
              ),
          },
          {
            id: "constancia",
            titulo: "Constancia",
            detalle: r.aprobado ? "Lista para imprimir" : "Todavía cerrada",
            marca: <Icono d="M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14 7 21l5-3 5 3-1.5-7" />,
            lista: r.aprobado,
            cuerpo: r.aprobado ? (
              <Constancia p={p} />
            ) : (
              <>
                <h2>Constancia</h2>
                <p className="mt-1 text-suave">{curso.aprobacion}</p>
                <dl className="mt-4 space-y-4">
                  {[
                    ["Clases hechas", r.clases, curso.clases.length],
                    ["Proyectos puntuados", r.puntuados, curso.proyectos.length],
                    ["Promedio", r.promedio, 20],
                  ].map(([nombre, hecho, total]) => (
                    <div key={nombre}>
                      <dt className="flex justify-between gap-3">
                        <span>{nombre}</span>
                        <span className="font-bold">
                          {numeroPromedio(Number(hecho))} de {total}
                        </span>
                      </dt>
                      <dd>
                        <progress className="block h-2 w-full" max={Number(total)} value={Number(hecho)} aria-label={String(nombre)} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            ),
          },
        ]}
      />
    </div>
    </>
  );
}
