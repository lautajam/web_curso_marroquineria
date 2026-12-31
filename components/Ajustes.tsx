"use client";

import { useState } from "react";
import { ElegirDias } from "./Hoy";
import { CURSOS, NIVEL, SLUGS } from "@/lib/curso";
import { fecha, resumenCurso } from "@/lib/estado";
import { useFotos } from "@/lib/fotos";
import { actualizarPreferencias, usePreferencias, vacio, type Tema } from "@/lib/progreso";
import { useAvances } from "./Candado";
import { borrarTodo, exportar, importar, leerRespaldo, resumen, type Respaldo } from "@/lib/respaldo";

export function Ajustes() {
  const avances = useAvances();
  const p = usePreferencias() ?? vacio();
  const { fotos } = useFotos();
  const [pendiente, setPendiente] = useState<Respaldo | null>(null);
  const [aviso, setAviso] = useState("");
  const [borrando, setBorrando] = useState(0);
  const actual = resumen(avances ?? {}, fotos?.length ?? 0);

  async function descargar() {
    try {
      const url = URL.createObjectURL(await exportar());
      const a = document.createElement("a");
      a.href = url;
      a.download = `curso-cuero-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setAviso("Copia descargada.");
    } catch {
      setAviso("No pude armar la copia. Cerrá otras pestañas y probá de nuevo.");
    }
  }

  return (
    <fieldset className="grid min-w-0 gap-4 lg:grid-cols-2" disabled={!avances}>
      <Grupo titulo="Preferencias">
        <Fila titulo="Tu nombre" ayuda="Sale en la constancia." para="nombre">
          <input id="nombre" className="campo sm:w-72" autoComplete="name" value={p.nombre} onChange={(e) => {
            const v = e.target.value;
            actualizarPreferencias((x) => {
              x.nombre = v;
            });
          }} />
        </Fila>
        <Fila titulo="Días de clase" ayuda="Son dos por semana.">
          <div className="sm:w-72">
            <ElegirDias dias={p.dias} />
          </div>
        </Fila>
        <Fila titulo="Tema">
          <fieldset className="flex rounded-xl border border-linea bg-fondo p-1 sm:w-72">
            <legend className="sr-only">Tema</legend>
            {(["sistema", "claro", "oscuro"] as Tema[]).map((t) => (
              <label key={t} className="flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-lg px-3 text-suave has-checked:bg-cuero has-checked:font-bold has-checked:text-sobre-cuero has-focus-visible:outline-2 has-focus-visible:outline-hilo">
                <input type="radio" name="tema" className="sr-only" checked={p.tema === t} onChange={() => actualizarPreferencias((x) => void (x.tema = t))} />
                {t === "sistema" ? "Sistema" : t === "claro" ? "Claro" : "Oscuro"}
              </label>
            ))}
          </fieldset>
        </Fila>
        <Fila titulo="Sonido" ayuda="Al cambiar de bloque en el reloj." para="sonido">
          <input id="sonido" type="checkbox" role="switch" className="interruptor" checked={p.sonido} onChange={(e) => {
            const v = e.target.checked;
            actualizarPreferencias((x) => {
              x.sonido = v;
            });
          }} />
        </Fila>
      </Grupo>

      <Grupo titulo="Tu avance">
        <ul className="space-y-3 px-5 py-3">
          {SLUGS.map((s) => {
            const curso = CURSOS[s];
            const r = avances ? resumenCurso(curso, avances[s]) : null;
            return (
              <li key={s} data-curso={s} className="max-w-none">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-bold text-cuero-texto">Nivel {NIVEL[s].toLowerCase()}</span>
                  <span className="text-sm text-suave">
                    {r?.clases ?? 0} de {curso.clases.length} clases · {r?.puntuados ?? 0} de {curso.proyectos.length} proyectos
                  </span>
                </p>
                <progress className="mt-1 block h-2 w-full" max={curso.clases.length} value={r?.clases ?? 0} aria-label={`Clases hechas, nivel ${NIVEL[s].toLowerCase()}`} />
              </li>
            );
          })}
        </ul>
        <Fila titulo="Copia de seguridad" ayuda="Tu avance vive solo en este navegador. Exportalo cada tanto.">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="boton boton-lleno" onClick={() => void descargar()} disabled={!fotos}>
              Exportar
            </button>
            <label className="boton has-focus-visible:outline-2 has-focus-visible:outline-hilo">
              Importar
              <input
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={async (e) => {
                  const archivo = e.target.files?.[0];
                  e.target.value = "";
                  if (!archivo) return;
                  setAviso("");
                  try {
                    setPendiente(leerRespaldo(await archivo.text()));
                  } catch (error) {
                    setPendiente(null);
                    setAviso((error as Error).message);
                  }
                }}
              />
            </label>
          </div>
        </Fila>
        {pendiente && (
          <div className="bg-papel p-4" role="alertdialog" aria-label="Confirmar importación">
            <p>
              <strong>Vas a perder lo que hay ahora:</strong> {actual}.
            </p>
            <p>
              <strong>Lo reemplaza la copia del {fecha(pendiente.fecha)}:</strong> {resumen(pendiente.cursos, pendiente.fotos.length)}.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="boton boton-lleno"
                onClick={async () => {
                  try {
                    await importar(pendiente);
                    setAviso("Copia importada.");
                  } catch {
                    setAviso("No pude importar la copia. No se cambió nada de las fotos; liberá espacio y probá de nuevo.");
                  }
                  setPendiente(null);
                }}
              >
                Reemplazar mi avance
              </button>
              <button type="button" className="boton" onClick={() => setPendiente(null)}>
                Cancelar
              </button>
            </div>
          </div>
        )}
        <Fila titulo="Borrar todo" ayuda="Elimina el avance, las fotos y los ajustes.">
          {borrando === 0 && (
            <button type="button" className="boton text-[light-dark(#a3261f,#f2a099)]" onClick={() => setBorrando(1)}>
              Borrar todo
            </button>
          )}
        </Fila>
        {borrando > 0 && (
          <div className="bg-papel p-4" role="alertdialog" aria-label="Confirmar borrado">
            <p>{borrando === 1 ? `Se van a borrar ${actual}, además de tus ajustes.` : "Última confirmación: esto no se puede deshacer."}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="boton" onClick={() => setBorrando(0)}>
                Cancelar
              </button>
              <button
                key={borrando}
                type="button"
                className="boton boton-lleno"
                onClick={async () => {
                  if (borrando === 1) return setBorrando(2);
                  try {
                    await borrarTodo();
                    setAviso("Se borró todo.");
                  } catch {
                    setAviso("No pude borrar las fotos. Probá de nuevo.");
                  }
                  setBorrando(0);
                }}
              >
                {borrando === 1 ? "Sí, quiero borrar" : "Borrar definitivamente"}
              </button>
            </div>
          </div>
        )}
      </Grupo>
      <p className="font-bold empty:hidden lg:col-span-2" role="status">
        {aviso}
      </p>
    </fieldset>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section aria-label={titulo} className="flex flex-col">
      <h2 className="mb-2 text-xl!">{titulo}</h2>
      <div className="panel flex flex-1 flex-col divide-y divide-linea overflow-hidden p-0! *:flex-auto">{children}</div>
    </section>
  );
}

/** Qué es, a la izquierda; con qué se cambia, a la derecha. */
function Fila({ titulo, ayuda, para, children }: { titulo: string; ayuda?: string; para?: string; children: React.ReactNode }) {
  const Etiqueta = para ? "label" : "p";
  return (
    <div className="flex flex-col justify-center gap-2 px-4 py-2.5 sm:min-h-16 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5">
      <div className="min-w-0">
        <Etiqueta htmlFor={para} className="block font-bold">
          {titulo}
        </Etiqueta>
        {ayuda && <p className="text-sm text-suave">{ayuda}</p>}
      </div>
      <div className="flex-none">{children}</div>
    </div>
  );
}
