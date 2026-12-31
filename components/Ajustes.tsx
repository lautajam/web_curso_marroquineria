"use client";

import { useState } from "react";
import { ElegirDias } from "./Hoy";
import { fecha } from "@/lib/estado";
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
    <fieldset className="min-w-0 space-y-10" disabled={!avances}>
      <section className="panel space-y-5">
        <label className="block max-w-sm">
          <span className="block font-bold">Tu nombre (para la constancia)</span>
          <input className="campo" autoComplete="name" value={p.nombre} onChange={(e) => {
            const v = e.target.value;
            actualizarPreferencias((x) => {
              x.nombre = v;
            });
          }} />
        </label>
        <div>
          <p className="font-bold">Días de clase</p>
          <ElegirDias dias={p.dias} />
        </div>
        <fieldset>
          <legend className="font-bold">Tema</legend>
          {(["sistema", "claro", "oscuro"] as Tema[]).map((t) => (
            <label key={t} className="casilla">
              <input type="radio" name="tema" checked={p.tema === t} onChange={() => actualizarPreferencias((x) => void (x.tema = t))} />
              {t === "sistema" ? "Como el sistema" : t === "claro" ? "Claro" : "Oscuro"}
            </label>
          ))}
        </fieldset>
        <label className="casilla">
          <input type="checkbox" checked={p.sonido} onChange={(e) => {
            const v = e.target.checked;
            actualizarPreferencias((x) => {
              x.sonido = v;
            });
          }} />
          Sonido al cambiar de bloque
        </label>
      </section>

      <section aria-labelledby="copia" className="panel">
        <h2 id="copia">Copia de tu avance</h2>
        <p>Tu avance vive solo en este navegador. Exportalo cada tanto.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" className="boton boton-lleno" onClick={() => void descargar()} disabled={!fotos}>
            Exportar avance
          </button>
          <label className="boton has-focus-visible:outline-3 has-focus-visible:outline-hilo">
            Importar avance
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
        {pendiente && (
          <div className="panel mt-4" role="alertdialog" aria-label="Confirmar importación">
            <p>
              <strong>Vas a perder lo que hay ahora:</strong> {actual}.
            </p>
            <p>
              <strong>Lo reemplaza la copia del {fecha(pendiente.fecha)}:</strong> {resumen(pendiente.cursos, pendiente.fotos.length)}.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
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
        <p className="mt-3 font-bold" role="status">
          {aviso}
        </p>
      </section>

      <section aria-labelledby="borrar" className="panel">
        <h2 id="borrar">Borrar todo</h2>
        {borrando === 0 ? (
          <button type="button" className="boton mt-2" onClick={() => setBorrando(1)}>
            Borrar todo
          </button>
        ) : (
          <div className="panel mt-2" role="alertdialog" aria-label="Confirmar borrado">
            <p>
              {borrando === 1 ? `Se van a borrar ${actual}, además de tus ajustes.` : "Última confirmación: esto no se puede deshacer."}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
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
      </section>
    </fieldset>
  );
}
