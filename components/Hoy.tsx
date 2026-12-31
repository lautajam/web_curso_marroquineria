"use client";

import { useCurso } from "@/lib/contexto";
import Link from "next/link";
import { Avance } from "./Costura";
import { Ilustracion } from "./Ilustraciones";
import { Remache } from "./Taller";

import { estadoClase, estadoKit, hechas, pesos, proximaClase, ultimaHecha } from "@/lib/estado";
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

/** La clase que toca, con sus dos horas. Antes de cargar el avance ocupa el mismo lugar, así no salta. */
function ClaseDeHoy({ p }: { p: Progreso | null }) {
  const { curso, ruta } = useCurso();
  const n = p ? proximaClase(curso, p) : null;
  const fin = !!p && !n;
  const k = fin ? null : curso.clases[(n ?? 1) - 1];
  const dias = usePreferencias()?.dias ?? [];
  return (
    <section className={`panel flex flex-col sm:p-7! ${p ? "" : "invisible"}`} aria-busy={!p}>
      <p className="text-sm font-bold text-cuero-texto">{k ? `Clase ${k.n} de ${curso.clases.length} · 2 horas` : curso.titulo}</p>
      <h1 className="mt-1">{k ? k.titulo : `Hiciste las ${curso.clases.length} clases`}</h1>
      <p className="mt-2 text-suave">{k ? k.objetivo : "Revisá tus puntajes y tu constancia."}</p>
      {k && (
        <ol aria-label="El plan de las dos horas" className="mt-4 divide-y divide-linea border-y border-linea">
          {k.plan.map((b, i) => (
            <li key={i} className="flex max-w-none items-baseline gap-3 py-1">
              <span className="w-10 flex-none font-bold text-cuero-texto tabular-nums">{b.min}′</span>
              <span>{b.actividad}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4">
        <Link href={ruta(k ? `/clase/${k.n}/` : "/portfolio/")} className="boton boton-grande boton-lleno max-sm:w-full">
          {fin ? "Ver portfolio" : p && k && estadoClase(p, k.n) === "en curso" ? "Seguir clase" : "Empezar clase"}
        </Link>
        <p className="font-bold">{p && k ? cuando(dias) : ""}</p>
      </div>
    </section>
  );
}

function ProximoProyecto({ p }: { p: Progreso | null }) {
  const { curso, ruta, slug } = useCurso();
  const n = p ? proximaClase(curso, p) : 1;
  const proy = curso.proyectos.find((x) => x.clase >= (n ?? curso.clases.length)) ?? curso.proyectos[0];
  const faltan = n ? proy.clase - n : 0;
  return (
    <Link href={ruta(`/proyecto/${proy.id}/`)} className="panel flex items-center gap-4 p-3! hover:border-cuero">
      <span className="tapete block w-28 flex-none p-2">
        <Ilustracion curso={slug} id={proy.id} />
      </span>
      <span className="block">
        <span className="block text-sm text-suave">Próximo proyecto</span>
        <span className="titulo-item block">{proy.titulo}</span>
        <span className="block text-sm">
          Clase {proy.clase}
          {faltan > 0 && ` · en ${faltan} ${faltan === 1 ? "clase" : "clases"}`}
        </span>
      </span>
    </Link>
  );
}

function PrimerosPasos({ p }: { p: Progreso }) {
  const { curso, ruta, slug } = useCurso();
  const { actualizar } = useAcciones();
  const dias = usePreferencias()?.dias ?? [];
  const paso = "panel flex flex-col gap-2 p-4!";
  const primeras = curso.kit.filter((i) => i.etapa === 1);
  const tengoKit = primeras.every((i) => estadoKit(p, i).estado === "lo tengo");
  return (
    <section aria-labelledby="arranque">
      <h2 id="arranque">Para arrancar</h2>
      {curso.requisitos && <p className="mt-1">Requisito: {curso.requisitos}</p>}
      <ol className="mt-3 grid gap-4 md:grid-cols-3">
        <li className={paso}>
          <div className="flex items-center gap-3">
            <Remache>1</Remache>
            <h3>Conseguí el kit</h3>
          </div>
          <label className="casilla min-h-0!">
            <input
              type="checkbox"
              checked={tengoKit}
              onChange={(e) => {
                const v = e.target.checked;
                actualizar((x) => {
                  // Es lo mismo que marcar cada cosa en Materiales; al destildar vuelven a como venían.
                  for (const i of primeras) x.kit[i.item] = { ...x.kit[i.item], estado: v ? "lo tengo" : undefined };
                });
              }}
            />
            Ya lo tengo
          </label>
          <Link className="boton mt-auto" href={ruta("/kit/")}>
            Ver la lista de materiales
          </Link>
        </li>
        <li className={paso}>
          <div className="flex items-center gap-3">
            <Remache>2</Remache>
            <h3>Imprimí el cuadernillo</h3>
          </div>
          <label className="casilla min-h-0!">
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
          <a className="boton mt-auto" href={CUADERNILLO[slug]} download>
            Descargar el PDF
          </a>
        </li>
        <li className={paso}>
          <div className="flex items-center gap-3">
            <Remache>3</Remache>
            <h3>Elegí tus días</h3>
          </div>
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

  if (!k && !lista.length) return null;
  const total = lista.map((i) => estadoKit(p, i)).filter((x) => x.estado !== "buscar en casa").reduce((t, x) => t + (x.precio ?? 0), 0);
  return (
    <div className="grid gap-4 lg:auto-cols-fr lg:grid-flow-col">
      {k && (
        <section className="panel" aria-labelledby="tarea">
          <h2 id="tarea">Tarea de la clase {k.n}</h2>
          <label className="casilla items-start">
            <input type="checkbox" className="mt-1" checked={false} onChange={() => actualizarClase(k.n, (c) => void (c.tareaHecha = true))} />
            <span>
              {k.tarea} ({k.tareaMinutos} min)
            </span>
          </label>
        </section>
      )}
      {!!lista.length && (
        <section className="panel flex flex-wrap items-center justify-between gap-3" aria-labelledby="compras">
          <div>
            <h2 id="compras">Para conseguir: etapa {lista[0].etapa}</h2>
            <p>
              {lista.length} {lista.length === 1 ? "cosa" : "cosas"}
              {total > 0 && (
                <>
                  {" · "}
                  <strong>{pesos(total)}</strong>
                </>
              )}
            </p>
          </div>
          <Link className="boton" href={ruta("/kit/")}>
            Ir a materiales
          </Link>
        </section>
      )}
    </div>
  );
}

export function Hoy() {
  const { curso } = useCurso();
  const p = useProgreso();
  return (
    <div className="contenedor space-y-4 pt-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ClaseDeHoy p={p} />
        <div className="flex flex-col gap-4">
          <ProximoProyecto p={p} />
          <Avance className="flex-1" hechas={p ? hechas(curso, p) : null} proxima={p ? proximaClase(curso, p) : null} />
        </div>
      </div>
      {/* Los primeros pasos quedan hasta terminar una clase: abrirla no alcanza para sacarlos. */}
      {p && (hechas(curso, p).length ? <Pendientes p={p} /> : <PrimerosPasos p={p} />)}
    </div>
  );
}
