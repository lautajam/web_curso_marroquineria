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
        <div className="min-h-72 sm:min-h-96">
          <p className="font-bold sm:text-xl">{k ? `Clase ${k.n} de ${curso.clases.length} · 2 horas` : curso.titulo}</p>
          <h1 className="mt-2" style={{ fontSize: "clamp(1.9rem, 7.5vw, 4rem)", lineHeight: 1.08 }}>
            {k ? k.titulo : fin ? `Hiciste las ${curso.clases.length} clases` : "Buscando tu próxima clase"}
          </h1>
          <p className="mt-3 sm:mt-4 sm:text-xl">{k ? k.objetivo : fin ? "Revisá tus puntajes y tu constancia." : curso.subtitulo}</p>
          <Link href={ruta(k ? `/clase/${k.n}/` : fin ? "/portfolio/" : "/curso/")} className="boton boton-grande boton-sobre mt-4 max-sm:w-full sm:mt-6">
            {fin ? "Ver portfolio" : !p || !k ? "Ver el programa" : estadoClase(p, k.n) === "en curso" ? "Seguir clase" : "Empezar clase"}
          </Link>
          <p className="mt-3 min-h-7 font-bold sm:mt-4">{p && k ? cuando(dias) : ""}</p>
        </div>
        <Link
          href={ruta(`/proyecto/${proy.id}/`)}
          className="flex w-full items-center gap-3 rounded-2xl bg-papel p-3 text-tinta shadow-[0_6px_0_var(--cuero-hondo)] lg:block lg:max-w-sm lg:rotate-2 lg:justify-self-center lg:rounded-3xl lg:p-5 lg:shadow-[0_14px_0_var(--cuero-hondo)]"
        >
          <span className="block w-24 flex-none sm:w-32 lg:w-full">
            <Ilustracion curso={slug} id={proy.id} />
          </span>
          <span className="block">
            <span className="block font-serif text-xl font-bold lg:mt-2 lg:text-2xl">{proy.titulo}</span>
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
          <li key={i} style={{ flexGrow: b.min }} className="flex items-baseline gap-3 rounded-xl border-2 border-linea bg-papel p-3 md:basis-0 md:flex-col md:gap-1">
            <span className="w-11 flex-none font-serif text-2xl font-bold text-cuero-texto md:w-auto">{b.min}′</span>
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
    <fieldset className="mt-2 flex flex-wrap gap-2">
      <legend className="sr-only">Días de clase</legend>
      {[1, 2, 3, 4, 5, 6, 0].map((d) => (
        <label key={d} className="boton has-checked:bg-hilo has-checked:text-sobre-hilo has-focus-visible:outline-3 has-focus-visible:outline-hilo">
          <input
            type="checkbox"
            className="sr-only"
            checked={dias.includes(d)}
            onChange={(e) => {
              const v = e.target.checked;
              actualizarPreferencias((x) => {
                x.dias = v ? [...x.dias, d] : x.dias.filter((y) => y !== d);
              });
            }}
          />
          {DIAS[d]}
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
      {!!lista.length && (
        <section aria-labelledby="compras">
          <h2 id="compras">Para conseguir: etapa {lista[0].etapa}</h2>
          <details>
          <summary className="min-h-11 content-center">
            {lista.length === 1 ? "Falta 1 cosa" : `Faltan ${lista.length} cosas`}
          </summary>
          <ul className="mt-2 list-disc pl-6">
            {lista.map((i) => {
              const { precio, estado } = estadoKit(p, i);
              return (
                <li key={i.item}>
                  {i.item}
                  {estado === "buscar en casa" ? " (buscar en casa)" : precio !== null ? ` · ${pesos(precio)}` : ""}
                </li>
              );
            })}
          </ul>
          <Link className="enlace inline-flex min-h-11 items-center" href={ruta("/kit/")}>
            Ir a materiales
          </Link>
          </details>
        </section>
      )}
    </>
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
