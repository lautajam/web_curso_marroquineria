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
    <details open={abierta} className="group rounded-2xl border-2 border-linea bg-fondo open:border-cuero-texto">
      <summary className="flex min-h-14 list-none items-center gap-3 rounded-2xl px-3 py-2 sm:min-h-18 sm:gap-4 sm:px-4 sm:py-3 [&::-webkit-details-marker]:hidden">
        <Remache className="group-open:hidden">+</Remache>
        <Remache className="hidden! group-open:inline-grid!">−</Remache>
        <h2>{titulo}</h2>
      </summary>
      <div className="px-3 pb-4 sm:px-6 sm:pb-5">{children}</div>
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
            <h1 className="mt-3" style={{ fontSize: "clamp(1.75rem, 7vw, 3.5rem)", lineHeight: 1.1 }}>
              <span className="block text-lg sm:text-2xl">Clase {n}</span>
              {k.titulo}
            </h1>
            <p className="mt-2 sm:mt-3 sm:text-xl">{k.objetivo}</p>
            <div role="group" aria-label="Cómo ver la clase" className="mt-4 grid grid-cols-2 gap-2 sm:mt-6 sm:flex sm:gap-3">
              <button type="button" className={`boton boton-grande ${taller ? "boton-hueco" : "boton-sobre"}`} onClick={() => modo("taller")} disabled={!p} aria-pressed={taller}>
                Modo taller
              </button>
              <button type="button" className="boton boton-grande boton-hueco" aria-pressed={!taller} onClick={() => modo("completa")} disabled={!p}>
                Vista completa
              </button>
            </div>
          </div>
          {proy && (
            <Link href={ruta(`/proyecto/${proy.id}/`)} className="flex w-full items-center gap-3 rounded-2xl bg-papel p-3 text-tinta shadow-[0_6px_0_var(--cuero-hondo)] md:block md:w-64 md:rotate-2 md:p-4">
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
      <div className="min-w-0 space-y-4">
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
              <li key={x} className="panel max-w-none sm:text-xl">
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
              <li key={x} className="flex max-w-none items-center gap-3 sm:gap-4 sm:text-xl">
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
                <details className="panel py-2">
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
            <div className="mt-3 flex h-10 rounded-xl bg-cuero px-2 text-sobre-cuero" role="img" aria-label={`${p ? hechas(curso, p).length : 0} de ${curso.clases.length} puntadas cosidas`}>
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
          <button type="button" className="boton boton-lleno boton-grande w-full" onClick={terminar} disabled={!p}>
            Terminé la clase
          </button>
        )}
      </div>

      <nav aria-label="Otras clases" className="mt-6 flex justify-between gap-3">
        {n > 1 ? <Link className="enlace inline-flex min-h-11 items-center" href={ruta(`/clase/${n - 1}/`)}>Clase anterior</Link> : <span />}
        {n < curso.clases.length && <Link className="enlace inline-flex min-h-11 items-center" href={ruta(`/clase/${n + 1}/`)}>Clase siguiente</Link>}
      </nav>
      </div>
      </div>
      </div>
    </article>
  );
}
