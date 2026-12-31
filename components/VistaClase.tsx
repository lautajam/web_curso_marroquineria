"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BarraPlan } from "./BarraPlan";
import { Puntada } from "./Costura";
import { ModoTaller } from "./ModoTaller";
import { VideoYoutube } from "./VideoYoutube";
import { ExtrasClase } from "./ExtrasClase";
import { Ilustracion } from "./Ilustraciones";
import { Remache } from "./Taller";

import { estadoClase, hechas } from "@/lib/estado";
import { pausar } from "@/lib/cronometro";
import { useAcciones, claseVacia, useProgreso, usePreferencias, type AvanceClase } from "@/lib/progreso";
import { useCronometro } from "@/lib/useCronometro";

function Seccion({ titulo, abierta = false, children }: { titulo: string; abierta?: boolean; children: React.ReactNode }) {
  return (
    <details open={abierta} className="group rounded-xl border border-linea bg-superficie">
      <summary className="flex min-h-14 list-none items-center justify-between gap-3 rounded-xl px-4 py-2 sm:px-5 [&::-webkit-details-marker]:hidden">
        <h2>{titulo}</h2>
        <span aria-hidden="true" className="text-2xl leading-none text-suave group-open:rotate-45">+</span>
      </summary>
      <div className="px-4 pb-4 sm:px-5 sm:pb-5">{children}</div>
    </details>
  );
}

export function VistaClase({ n }: { n: number }) {
  const { curso, ruta, slug } = useCurso();
  const { actualizarClase } = useAcciones();
  const k = curso.clases[n - 1];
  const p = useProgreso();
  const a: AvanceClase = p?.clases[n] ?? claseVacia();
  const minutos = k.plan.map((b) => b.min);
  const crono = useCronometro(n, minutos, a.crono, usePreferencias()?.sonido ?? true);
  const [recienHecha, setRecienHecha] = useState(false);
  const finRef = useRef<HTMLDivElement>(null);
  const proy = k.proyecto ? curso.proyectos.find((x) => x.id === k.proyecto) : null;
  const taller = a.modo === "taller";
  const falta = p && !a.hecha ? curso.clases.find((x) => x.n < n && estadoClase(p, x.n) !== "hecha") : undefined;

  const irA = useCallback(
    (paso: number) =>
      actualizarClase(n, (c) => {
        c.paso = paso;
      }),
    [n, actualizarClase],
  );
  const modo = (m: AvanceClase["modo"]) =>
    actualizarClase(n, (c) => {
      c.modo = m;
    });

  const terminar = () => {
    actualizarClase(n, (c) => {
      c.hecha = new Date().toISOString();
      c.modo = "completa";
      c.paso = 0;
      c.crono = pausar(c.crono, Date.now());
    });
    setRecienHecha(true);
  };

  useEffect(() => {
    if (recienHecha) finRef.current?.focus();
  }, [recienHecha]);

  return (
    <article>
      <header className="banda">
        <div className="contenedor flex flex-wrap items-center justify-between gap-4 sm:gap-6">
          <div className="min-w-0 flex-1 basis-80">
            <p className="font-bold">
              <Link href={ruta("/curso/")} className="inline-flex min-h-11 items-center underline underline-offset-4">
                Unidad {k.unidad}: {curso.unidades[k.unidad - 1].titulo}
              </Link>
              {" · "}Semana {k.semana}
            </p>
            <h1 className="mt-1">
              <span className="block font-sans text-sm text-cuero-texto">Clase {n}</span>
              {k.titulo}
            </h1>
            <p className="mt-2 text-suave">{k.objetivo}</p>
            <div role="group" aria-label="Cómo ver la clase" className="mt-4 flex flex-wrap gap-2 *:flex-1 sm:*:flex-none">
              <button type="button" className={`boton whitespace-nowrap ${taller ? "boton-hueco" : "boton-sobre"}`} onClick={() => modo("taller")} disabled={!p} aria-pressed={taller}>
                Modo taller
              </button>
              <button type="button" className={`boton whitespace-nowrap ${taller ? "boton-sobre" : "boton-hueco"}`} aria-pressed={!taller} onClick={() => modo("completa")} disabled={!p}>
                Vista completa
              </button>
            </div>
          </div>
          {proy && (
            <Link href={ruta(`/proyecto/${proy.id}/`)} className="flex w-full items-center gap-3 rounded-xl border border-linea bg-superficie p-3 md:block md:w-52">
              <span className="block w-20 flex-none md:w-full">
                <Ilustracion curso={slug} id={proy.id} />
              </span>
              <span className="block">
                En esta clase hacés el proyecto: <strong>{proy.titulo}</strong>
              </span>
            </Link>
          )}
        </div>
      </header>

      <div className="contenedor pt-5 sm:pt-8">
      {falta && (
        <p className="panel mb-6 max-w-none" role="status">
          Todavía no hiciste la <Link className="enlace" href={ruta(`/clase/${falta.n}/`)}>clase {falta.n}</Link>. Podés seguir igual.
        </p>
      )}

      {taller && <ModoTaller clase={k} paso={a.paso} crono={crono} irA={irA} salir={() => modo("completa")} terminar={terminar} />}

      <ExtrasClase n={n} />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <aside className="panel sticky top-4 hidden lg:order-2 lg:block">
          <h2 className="mb-3">Reloj de la clase</h2>
          <BarraPlan plan={k.plan} crono={crono} />
        </aside>
      <div className="min-w-0 space-y-2">
        <Seccion titulo="Materiales" abierta>
          <ul className="grid gap-2 sm:grid-cols-2">
            {k.materiales.map((m, i) => (
              <li key={m} className="max-w-none">
                <label className="opcion">
                  <input
                    type="checkbox"
                    checked={a.materiales.includes(i)}
                    disabled={!p}
                    onChange={(e) => {
                      const marcado = e.target.checked;
                      actualizarClase(n, (c) => {
                        c.materiales = marcado ? [...c.materiales, i] : c.materiales.filter((x) => x !== i);
                      });
                    }}
                  />
                  {m}
                </label>
              </li>
            ))}
          </ul>
        </Seccion>

        {k.videos.length > 0 && (
        <Seccion titulo={k.videos.length > 1 ? "Videos" : "Video"}>
          <div className="grid gap-6 md:grid-cols-2">
            {k.videos.map((v) => (
              <VideoYoutube key={v} video={curso.videos[v]} />
            ))}
          </div>
          <p className="mt-4">Los videos necesitan conexión.</p>
        </Seccion>
        )}

        <Seccion titulo="Ideas clave">
          <ul className="space-y-3">
            {k.claves.map((x) => (
              <li key={x} className="max-w-none border-l-2 border-cuero py-0.5 pl-3">
                {x}
              </li>
            ))}
          </ul>
        </Seccion>

        <Seccion titulo="Plan de las 2 horas" abierta={a.crono.desde !== null}>
          <div className="lg:hidden">
            <BarraPlan plan={k.plan} crono={crono} />
          </div>
          <ol className="mt-4">
            {k.plan.map((b, i) => (
              <li key={i} className={`flex gap-3 py-1 ${i === crono.bloque && crono.ms > 0 ? "font-bold" : ""}`}>
                <span className="w-16 flex-none tabular-nums">{b.min} min</span>
                {b.actividad}
              </li>
            ))}
          </ol>
        </Seccion>

        <Seccion titulo="Pasos">
          <ol className="space-y-4">
            {k.pasos.map((x, i) => (
              <li key={x} className="flex max-w-none items-center gap-3">
                <Remache>{i + 1}</Remache>
                {x}
              </li>
            ))}
          </ol>
          <button type="button" className="boton boton-lleno mt-5" onClick={() => modo("taller")} disabled={!p}>
            Hacerlos en modo taller
          </button>
        </Seccion>

        <Seccion titulo="Errores comunes">
          <ul className="space-y-2">
            {k.errores.map((e) => (
              <li key={e.error}>
                <details className="rounded-lg border border-linea px-3 py-1">
                  <summary className="min-h-11 content-center font-bold">{e.error}</summary>
                  <p className="pt-2">{e.arreglo}</p>
                </details>
              </li>
            ))}
          </ul>
        </Seccion>

        <Seccion titulo="Tarea">
          <p>{k.tarea}</p>
          <p className="mt-1">Te lleva unos {k.tareaMinutos} minutos.</p>
          <p className="mt-3">
            <strong>Listo cuando:</strong> {k.listo}
          </p>
        </Seccion>

        <Seccion titulo="Notas" abierta={!!a.nota}>
          <label htmlFor="nota" className="block">
            Qué te salió, qué te costó, qué cambiarías.
          </label>
          <textarea
            id="nota"
            rows={5}
            className="campo mt-2"
            value={a.nota}
            disabled={!p}
            onChange={(e) => {
              const nota = e.target.value;
              actualizarClase(n, (c) => {
                c.nota = nota;
              });
            }}
          />
          <p aria-live="polite">{a.nota ? "Se guarda sola." : " "}</p>
        </Seccion>
      <div ref={finRef} tabIndex={-1} className="pt-4 focus:outline-none">
        {a.hecha ? (
          <section className="panel" aria-label="Clase terminada">
            <h2>Clase {n} terminada</h2>
            <div className="mt-3 flex h-6" role="img" aria-label={`${p ? hechas(curso, p).length : 0} de ${curso.clases.length} puntadas cosidas`}>
              {curso.clases.map((x) => (
                <span key={x.n} className="h-full flex-1">
                  <Puntada hecha={!!p?.clases[x.n]?.hecha} nueva={recienHecha && x.n === n} />
                </span>
              ))}
            </div>
            <p className="mt-4">
              <strong>Tarea:</strong> {k.tarea} ({k.tareaMinutos} min)
            </p>
            <label className="casilla">
              <input
                type="checkbox"
                checked={a.tareaHecha}
                onChange={(e) => {
                  const v = e.target.checked;
                  actualizarClase(n, (c) => {
                    c.tareaHecha = v;
                  });
                }}
              />
              Ya hice la tarea
            </label>
            <p className="mt-2">
              <strong>Listo cuando:</strong> {k.listo}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {n < curso.clases.length ? (
                <Link className="boton boton-lleno boton-grande" href={ruta(`/clase/${n + 1}/`)}>
                  Ir a la clase {n + 1}
                </Link>
              ) : (
                <Link className="boton boton-lleno boton-grande" href={ruta("/portfolio/")}>
                  Ver tu portfolio
                </Link>
              )}
              <button
                type="button"
                className="boton"
                onClick={() => {
                  setRecienHecha(false);
                  actualizarClase(n, (c) => {
                    c.hecha = null;
                  });
                }}
              >
                Marcar como no terminada
              </button>
            </div>
          </section>
        ) : (
          <div className="panel flex flex-wrap items-center justify-between gap-3">
            <p>Cuando termines, se cose la puntada {n}.</p>
            <button type="button" className="boton boton-lleno boton-grande max-sm:w-full" onClick={terminar} disabled={!p}>
              Terminé la clase
            </button>
          </div>
        )}
      </div>

      <nav aria-label="Otras clases" className="mt-4 grid gap-3 sm:grid-cols-2">
        {[n - 1, n + 1].map((m) => {
          const otra = curso.clases[m - 1];
          if (!otra) return <span key={m} className="max-sm:hidden" />;
          return (
            <Link key={m} href={ruta(`/clase/${m}/`)} className={`rounded-xl border border-linea p-4 hover:border-cuero ${m > n ? "sm:text-right" : ""}`}>
              <span className="block text-sm text-suave">{m < n ? "← Clase anterior" : "Clase siguiente →"}</span>
              <span className="titulo-item block">{otra.titulo}</span>
            </Link>
          );
        })}
      </nav>
      </div>
      </div>
      </div>
    </article>
  );
}
