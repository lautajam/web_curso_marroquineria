"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { CosturaGrande } from "./Costura";
import { Ilustracion } from "./Ilustraciones";
import { Remache } from "./Taller";

import { empezo, estadoClase, estadoKit, hechas, pesos, proximaClase, ultimaHecha } from "@/lib/estado";
import { useAcciones, actualizarPreferencias, usePreferencias, useProgreso, type Progreso } from "@/lib/progreso";
import { CUADERNILLO } from "@/lib/curso";

export const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function cuando(dias: number[]) {
  if (!dias.length) return null;
  const hoy = new Date().getDay();
  if (dias.includes(hoy)) return "Hoy es día de clase.";
  const sig = [1, 2, 3, 4, 5, 6].map((d) => (hoy + d) % 7).find((d) => dias.includes(d));
  return sig === undefined ? null : `Tu próximo día de clase es el ${DIAS[sig]}.`;
}

/** Siempre los mismos elementos: al cargar el avance solo cambia el texto, sin saltos. */
function Banda({ p }: { p: Progreso | null }) {
  const { curso, ruta, slug } = useCurso();
  const n = p ? proximaClase(curso, p) : null;
  const k = n ? curso.clases[n - 1] : null;
  const fin = !!p && !k;
  const dias = usePreferencias()?.dias ?? [];
  const proy = curso.proyectos.find((x) => x.clase >= (k?.n ?? (fin ? curso.clases.length : 1))) ?? curso.proyectos[0];
  return (
    <section className="banda" aria-busy={!p}>
      <div className="contenedor grid items-center gap-5 sm:gap-8 lg:grid-cols-[3fr_2fr]">
        <div>
          <p className="text-sm font-bold text-cuero-texto">{k ? `Clase ${k.n} de ${curso.clases.length} · 2 horas` : curso.titulo}</p>
          <h1 className="mt-2">
            {k ? k.titulo : fin ? `Hiciste las ${curso.clases.length} clases` : "Buscando tu próxima clase"}
          </h1>
          <p className="mt-3 text-suave">{k ? k.objetivo : fin ? "Revisá tus puntajes y tu constancia." : curso.subtitulo}</p>
          <Link href={ruta(k ? `/clase/${k.n}/` : fin ? "/portfolio/" : "/curso/")} className="boton boton-grande boton-sobre mt-5 max-sm:w-full">
            {fin ? "Ver portfolio" : !p || !k ? "Ver el programa" : estadoClase(p, k.n) === "en curso" ? "Seguir clase" : "Empezar clase"}
          </Link>
          <p className="mt-3 min-h-7 font-bold sm:mt-4">{p && k ? cuando(dias) : ""}</p>
        </div>
        <Link
          href={ruta(`/proyecto/${proy.id}/`)}
          className="flex w-full items-center gap-3 rounded-xl bg-papel p-4 lg:block lg:max-w-xs lg:justify-self-end"
        >
          <span className="block w-24 flex-none sm:w-32 lg:w-full">
            <Ilustracion curso={slug} id={proy.id} />
          </span>
          <span className="block">
            <span className="titulo-item block lg:mt-2">{proy.titulo}</span>
            <span className="block">Lo hacés en la clase {proy.clase}</span>
          </span>
        </Link>
      </div>
    </section>
  );
}

/** Las dos horas de hoy, bloque por bloque. */
function PlanDeHoy({ p }: { p: Progreso }) {
  const { curso } = useCurso();
  const n = proximaClase(curso, p);
  if (!n) return null;
  return (
    <section aria-labelledby="plan-hoy">
      <h2 id="plan-hoy">Tus dos horas</h2>
      <ol className="mt-3 flex flex-col gap-2 md:flex-row">
        {curso.clases[n - 1].plan.map((b, i) => (
          <li key={i} style={{ flexGrow: b.min }} className="flex items-baseline gap-3 rounded-xl border border-linea bg-superficie p-3 md:basis-0 md:flex-col md:gap-1">
            <span className="w-11 flex-none font-serif text-lg font-bold text-cuero-texto md:w-auto">{b.min}′</span>
            <span>{b.actividad}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PrimerosPasos({ p }: { p: Progreso }) {
  const { curso, ruta, slug } = useCurso();
  const { actualizar } = useAcciones();
  const dias = usePreferencias()?.dias ?? [];
  const paso = "panel flex flex-col gap-3";
  return (
    <section aria-labelledby="arranque">
      <h2 id="arranque">Para arrancar</h2>
      {curso.requisitos && <p className="mt-1">Requisito: {curso.requisitos}</p>}
      <ol className="mt-3 grid gap-4 md:grid-cols-3">
        <li className={paso}>
          <Remache>1</Remache>
          <h3>Conseguí el kit</h3>
          <Link className="boton mt-auto" href={ruta("/kit/")}>
            Ver la lista de materiales
          </Link>
        </li>
        <li className={paso}>
          <Remache>2</Remache>
          <h3>Imprimí el cuadernillo</h3>
          <a className="boton mt-auto" href={CUADERNILLO[slug]} download>
            Descargar el PDF
          </a>
          <label className="casilla">
            <input
              type="checkbox"
              checked={p.cuadernillo}
              onChange={(e) => {
                const v = e.target.checked;
                actualizar((x) => {
                  x.cuadernillo = v;
                });
              }}
            />
            Ya lo imprimí
          </label>
        </li>
        <li className={paso}>
          <Remache>3</Remache>
          <h3>Elegí tus días</h3>
          <p>Son dos clases por semana.</p>
          <ElegirDias dias={dias} />
        </li>
      </ol>
    </section>
  );
}

export function ElegirDias({ dias }: { dias: number[] }) {
  return (
    <fieldset className="mt-2 grid grid-cols-7 gap-1">
      <legend className="sr-only">Días de clase</legend>
      {[1, 2, 3, 4, 5, 6, 0].map((d) => (
        <label key={d} className="boton min-w-0 px-0! text-sm capitalize has-checked:bg-hilo has-checked:text-sobre-hilo has-focus-visible:outline-3 has-focus-visible:outline-hilo">
          <input
            type="checkbox"
            className="sr-only"
            aria-label={DIAS[d]}
            checked={dias.includes(d)}
            onChange={(e) => {
              const v = e.target.checked;
              actualizarPreferencias((x) => {
                x.dias = v ? [...x.dias, d] : x.dias.filter((y) => y !== d);
              });
            }}
          />
          <span aria-hidden="true">{DIAS[d].slice(0, 3)}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Pendientes({ p }: { p: Progreso }) {
  const { curso, ruta } = useCurso();
  const { actualizarClase } = useAcciones();
  const ultima = ultimaHecha(curso, p);
  const k = ultima && !p.clases[ultima].tareaHecha ? curso.clases[ultima - 1] : null;

  // Primero lo que falta de la etapa de la próxima clase; si está completo, lo de la etapa que sigue.
  const n = proximaClase(curso, p);
  const faltan = curso.kit.filter((i) => estadoKit(p, i).estado !== "lo tengo");
  const etapa = Math.min(...faltan.map((i) => i.etapa));
  const lista = n ? faltan.filter((i) => i.etapa === etapa) : [];

  return (
    <>
      {k && (
        <section className="panel" aria-labelledby="tarea">
          <h2 id="tarea">Tarea de la clase {k.n}</h2>
          <label className="casilla mt-2 items-start">
            <input type="checkbox" className="mt-1" checked={false} onChange={() => actualizarClase(k.n, (c) => void (c.tareaHecha = true))} />
            <span>
              {k.tarea} ({k.tareaMinutos} min)
            </span>
          </label>
        </section>
      )}
      {!!lista.length && <Compras p={p} lista={lista} enlace={ruta("/kit/")} />}
    </>
  );
}

function Compras({ p, lista, enlace }: { p: Progreso; lista: ReturnType<typeof useCurso>["curso"]["kit"]; enlace: string }) {
  const items = lista.map((i) => ({ nombre: i.item, ...estadoKit(p, i) }));
  const comprar = items.filter((i) => i.estado !== "buscar en casa");
  const casa = items.filter((i) => i.estado === "buscar en casa");
  const total = comprar.reduce((s, i) => s + (i.precio ?? 0), 0);
  return (
    <section className="panel" aria-labelledby="compras">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="compras">Para conseguir: etapa {lista[0].etapa}</h2>
        {total > 0 && (
          <p className="text-suave">
            Con precio: <strong className="text-tinta">{pesos(total)}</strong>
          </p>
        )}
      </div>
      {!!comprar.length && (
        <>
          <h3 className="mt-4 font-sans text-sm text-suave">Para comprar</h3>
          <ul className="grid gap-x-10 md:grid-cols-2">
            {comprar.map((i) => (
              <li key={i.nombre} className="flex max-w-none items-baseline justify-between gap-4 border-b border-linea py-2">
                <span>{i.nombre}</span>
                <span className={`flex-none tabular-nums ${i.precio === null ? "text-sm text-suave" : "font-bold"}`}>{i.precio === null ? "sin precio" : pesos(i.precio)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {!!casa.length && (
        <>
          <h3 className="mt-4 font-sans text-sm text-suave">Para buscar en casa</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {casa.map((i) => (
              <li key={i.nombre} className="rounded-full bg-papel px-3 py-1 text-sm">
                {i.nombre}
              </li>
            ))}
          </ul>
        </>
      )}
      <Link className="boton mt-4" href={enlace}>
        Ir a materiales
      </Link>
    </section>
  );
}

export function Hoy() {
  const { curso } = useCurso();
  const p = useProgreso();
  return (
    <>
      <Banda p={p} />
      <div className="contenedor space-y-8 pt-6 sm:space-y-10 sm:pt-8">
        <CosturaGrande hechas={p ? hechas(curso, p) : null} />
        {p && <PlanDeHoy p={p} />}
        {p && (empezo(p) ? <Pendientes p={p} /> : <PrimerosPasos p={p} />)}
      </div>
    </>
  );
}
