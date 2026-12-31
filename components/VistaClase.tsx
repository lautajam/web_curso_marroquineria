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
  const [elegida, setElegida] = useState<string | null>(null);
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

  const secciones: { id: string; titulo: string; cuerpo: React.ReactNode }[] = [
    { id: "materiales", titulo: "Materiales", cuerpo: (
        <>
          <ul className={`grid gap-2 ${k.materiales.length > 5 ? "sm:grid-cols-2" : ""}`}>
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
        </>
    ) },
    ...(k.videos.length
      ? [{ id: "videos", titulo: k.videos.length > 1 ? "Videos" : "Video", cuerpo: (
        <>
          <div className="grid gap-2">
            {k.videos.map((v) => (
              <VideoYoutube key={v} video={curso.videos[v]} fila={k.videos.length > 3 ? "chica" : "grande"} />
            ))}
          </div>
        </>
      ) }]
      : []),
    { id: "claves", titulo: "Ideas clave", cuerpo: (
        <>
          <ul className="space-y-3">
            {k.claves.map((x) => (
              <li key={x} className="max-w-none border-l-2 border-cuero py-0.5 pl-3">
                {x}
              </li>
            ))}
          </ul>
        </>
    ) },
    { id: "plan", titulo: "Plan de las 2 horas", cuerpo: (
        <>
          <ol className="divide-y divide-linea">
            {k.plan.map((b, i) => (
              <li key={i} className={`flex max-w-none gap-3 py-2 ${i === crono.bloque && crono.ms > 0 ? "font-bold" : ""}`}>
                <span className="w-16 flex-none tabular-nums">{b.min} min</span>
                {b.actividad}
              </li>
            ))}
          </ol>
        </>
    ) },
    { id: "pasos", titulo: "Pasos", cuerpo: (
        <>
          <ol className="space-y-2">
            {k.pasos.map((x, i) => (
              <li key={x} className="flex max-w-none items-center gap-3">
                <Remache>{i + 1}</Remache>
                {x}
              </li>
            ))}
          </ol>
        </>
    ) },
    { id: "errores", titulo: "Errores comunes", cuerpo: (
        <>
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
        </>
    ) },
    { id: "tarea", titulo: "Tarea", cuerpo: (
        <>
          <p>{k.tarea}</p>
          <p className="mt-1">Te lleva unos {k.tareaMinutos} minutos.</p>
          <p className="mt-3">
            <strong>Listo cuando:</strong> {k.listo}
          </p>
          <label className="casilla mt-3">
            <input
              type="checkbox"
              checked={a.tareaHecha}
              disabled={!p}
              onChange={(e) => {
                const v = e.target.checked;
                actualizarClase(n, (c) => {
                  c.tareaHecha = v;
                });
              }}
            />
            Ya hice la tarea
          </label>
        </>
    ) },
    { id: "notas", titulo: "Notas", cuerpo: (
        <>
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
        </>
    ) },
  ];
  // Sin elegir nada se ven los materiales; con el reloj andando, el plan.
  const actual = elegida ?? (a.crono.desde !== null ? "plan" : "materiales");

  return (
    <article>
      <header className="banda">
        <div className="contenedor flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 flex-1 basis-96">
            <p className="text-sm font-bold text-cuero-texto">
              Clase {n} ·{" "}
              <Link href={ruta("/curso/")} className="underline underline-offset-4">
                Unidad {k.unidad}: {curso.unidades[k.unidad - 1].titulo}
              </Link>
              {" · "}Semana {k.semana}
            </p>
            <h1 className="mt-1">{k.titulo}</h1>
            <p className="mt-1 text-suave">{k.objetivo}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 max-sm:w-full">
            {proy && (
              <Link href={ruta(`/proyecto/${proy.id}/`)} className="boton max-sm:flex-1">
                <span className="w-9 flex-none">
                  <Ilustracion curso={slug} id={proy.id} />
                </span>
                Proyecto: {proy.titulo}
              </Link>
            )}
            <button type="button" className="boton boton-lleno boton-grande max-sm:flex-1" onClick={() => modo("taller")} disabled={!p}>
              Modo taller
            </button>
          </div>
        </div>
      </header>

      <div className="contenedor pt-4">
        {falta && (
          <p className="panel mb-4 max-w-none py-2!" role="status">
            Todavía no hiciste la <Link className="enlace" href={ruta(`/clase/${falta.n}/`)}>clase {falta.n}</Link>. Podés seguir igual.
          </p>
        )}

        {taller && <ModoTaller clase={k} paso={a.paso} crono={crono} irA={irA} salir={() => modo("completa")} terminar={terminar} />}

        <ExtrasClase n={n} />

        <div className="grid gap-4 lg:grid-cols-[13rem_minmax(0,1fr)_18rem]">
          <nav aria-label="Partes de la clase">
            <ul className="flex h-full flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-1.5">
              {secciones.map((x) => (
                <li key={x.id} className="max-w-none lg:flex lg:flex-1">
                  <button
                    type="button"
                    aria-pressed={x.id === actual}
                    onClick={() => setElegida(x.id)}
                    className="flex min-h-11 w-full cursor-pointer lg:min-h-9 items-center rounded-xl border border-linea bg-superficie px-3 text-left font-bold hover:border-cuero aria-pressed:border-cuero aria-pressed:bg-cuero aria-pressed:text-sobre-cuero"
                  >
                    {x.titulo}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Alto fijo en la computadora: lo que no entra se desplaza adentro y la página no se mueve. */}
          <div className="min-w-0 lg:h-[25rem]">
            {secciones.map((x) => (
              <section key={x.id} hidden={x.id !== actual} aria-labelledby={`s-${x.id}`} className="panel lg:h-full lg:overflow-y-auto">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
                  <h2 id={`s-${x.id}`}>{x.titulo}</h2>
                  {x.id === "videos" && <p className="text-sm text-suave">Necesitan conexión.</p>}
                </div>
                {x.cuerpo}
              </section>
            ))}
          </div>

          <aside className="flex flex-col gap-3">
            <div ref={finRef} tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
              {a.hecha ? (
                <section className="panel flex flex-1 flex-col gap-3" aria-label="Clase terminada">
                  <h2>Clase {n} terminada</h2>
                  <div className="flex h-6" role="img" aria-label={`${p ? hechas(curso, p).length : 0} de ${curso.clases.length} puntadas cosidas`}>
                    {curso.clases.map((x) => (
                      <span key={x.n} className="h-full flex-1">
                        <Puntada hecha={!!p?.clases[x.n]?.hecha} nueva={recienHecha && x.n === n} />
                      </span>
                    ))}
                  </div>
                  <p>
                    <strong>Listo cuando:</strong> {k.listo}
                  </p>
                  <Link className="boton boton-lleno boton-grande mt-auto" href={ruta(n < curso.clases.length ? `/clase/${n + 1}/` : "/portfolio/")}>
                    {n < curso.clases.length ? `Ir a la clase ${n + 1}` : "Ver tu portfolio"}
                  </Link>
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
                </section>
              ) : (
                <section className="panel flex flex-1 flex-col" aria-label="Reloj de la clase">
                  <h2 className="mb-3">Reloj de la clase</h2>
                  <BarraPlan plan={k.plan} crono={crono} />
                  <button type="button" className="boton boton-lleno boton-grande mt-auto" onClick={terminar} disabled={!p}>
                    Terminé la clase
                  </button>
                </section>
              )}
            </div>

            <nav aria-label="Otras clases" className="grid grid-cols-2 gap-3">
              {[n - 1, n + 1].map((m) => {
                const otra = curso.clases[m - 1];
                if (!otra) return <span key={m} />;
                return (
                  <Link key={m} href={ruta(`/clase/${m}/`)} className="boton text-sm" title={otra.titulo}>
                    {m < n ? `← Clase ${m}` : `Clase ${m} →`}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      </div>
    </article>
  );
}
