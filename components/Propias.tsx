"use client";

/** Pantallas propias de los cursos 2 y 3: colores, tachas, mecanismo, máquina, fichas y serie. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { Fotos } from "./Fotos";
import { Imagen } from "./Imagen";
import { useCurso } from "@/lib/contexto";
import { pausar, reloj, transcurrido } from "@/lib/cronometro";
import { borrarFoto, claveFoto, useFotos } from "@/lib/fotos";
import { leerNumero, numero, tachas } from "@/lib/formulas";
import { useAcciones, useProgreso, vacio, type Ficha, type Pieza } from "@/lib/progreso";

const nuevoId = () => crypto.randomUUID();

function Texto({ etiqueta, valor, alCambiar, ancho = "", modo }: { etiqueta: string; valor: string; alCambiar: (v: string) => void; ancho?: string; modo?: "decimal" }) {
  return (
    <label className={`block ${ancho}`}>
      <span className="block font-bold">{etiqueta}</span>
      <input className="campo" inputMode={modo} value={valor} onChange={(e) => alCambiar(e.target.value)} />
    </label>
  );
}

function Casilla({ etiqueta, valor, alCambiar }: { etiqueta: string; valor: boolean; alCambiar: (v: boolean) => void }) {
  return (
    <label className="casilla">
      <input type="checkbox" checked={valor} onChange={(e) => alCambiar(e.target.checked)} />
      {etiqueta}
    </label>
  );
}

/* ---------- Curso 2: carta de colores ---------- */

export function CartaDeColores() {
  const { slug } = useCurso();
  const p = useProgreso() ?? vacio();
  const { actualizar } = useAcciones();
  const { fotos } = useFotos();
  const [elegidas, setElegidas] = useState<string[]>([]);
  const fotoDe = (id: string) => fotos?.find((f) => f.proyecto === claveFoto(slug, `color/${id}`));
  const cambiar = (id: string, campo: "tintura" | "manos" | "humedecida" | "destine", v: string | boolean) =>
    actualizar((x) => {
      x.muestras = x.muestras.map((m) => (m.id === id ? { ...m, [campo]: v } : m));
    });
  const comparadas = elegidas.map((id) => p.muestras.find((m) => m.id === id)).filter((m) => !!m);

  return (
    <div className="space-y-8">
      <button type="button" className="boton boton-lleno" onClick={() => actualizar((x) => void x.muestras.push({ id: nuevoId(), tintura: "", manos: "", humedecida: false, destine: false }))}>
        Agregar muestra
      </button>
      {comparadas.length === 2 && (
        <section aria-labelledby="comparar" className="panel">
          <h2 id="comparar">Comparación</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {comparadas.map((m) => {
              const f = fotoDe(m.id);
              return (
                <div key={m.id}>
                  {f ? <Imagen blob={f.blob} alt={m.tintura || "Muestra"} className="aspect-square w-full rounded-lg object-cover" /> : <p className="tapete grid aspect-square place-items-center">Sin foto</p>}
                  <p className="mt-2 font-bold">{m.tintura || "Sin nombre"}</p>
                  <p>Manos: {m.manos || "—"}</p>
                  <p>{m.humedecida ? "Humedecida antes" : "En seco"}</p>
                  <p>{m.destine ? "Destiñe" : "No destiñe"}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {p.muestras.map((m, i) => (
          <li key={m.id} className="panel max-w-none space-y-3">
            <h3>Muestra {i + 1}</h3>
            <Texto etiqueta="Tintura" valor={m.tintura} alCambiar={(v) => cambiar(m.id, "tintura", v)} />
            <Texto etiqueta="Manos" modo="decimal" valor={m.manos} alCambiar={(v) => cambiar(m.id, "manos", v)} />
            <Casilla etiqueta="Humedecí antes" valor={m.humedecida} alCambiar={(v) => cambiar(m.id, "humedecida", v)} />
            <Casilla etiqueta="Destiñe" valor={m.destine} alCambiar={(v) => cambiar(m.id, "destine", v)} />
            <Fotos proyecto={`color/${m.id}`} titulo="Foto" max={1} />
            <Casilla etiqueta="Comparar" valor={elegidas.includes(m.id)} alCambiar={(v) => setElegidas((e) => (v ? [...e.slice(-1), m.id] : e.filter((x) => x !== m.id)))} />
            <button
              type="button"
              className="boton"
              onClick={() => {
                if (!confirm(`¿Borrar la muestra ${i + 1} y su foto?`)) return;
                const f = fotoDe(m.id);
                if (f) void borrarFoto(f.id);
                actualizar((x) => void (x.muestras = x.muestras.filter((y) => y.id !== m.id)));
              }}
            >
              Borrar muestra
            </button>
          </li>
        ))}
      </ul>
      {!p.muestras.length && <p className="tapete max-w-none p-10 text-center">Todavía no cargaste muestras.</p>}
    </div>
  );
}

/* ---------- Curso 2: diseñador de tachas ---------- */

const TRAMO = 180; // mm por renglón impreso: entra en una hoja A4.

export function DisenadorTachas() {
  const p = useProgreso() ?? vacio();
  const { actualizar } = useAcciones();
  const d = p.tachas;
  const poner = (campo: keyof typeof d, v: string) => actualizar((x) => void (x.tachas = { ...x.tachas, [campo]: v }));

  const largo = leerNumero(d.largo, 10, 3000);
  const sep = leerNumero(d.separacion, 1, 3000);
  const hebilla = leerNumero(d.hebilla || "0", 0, 3000);
  const agujeros = leerNumero(d.agujeros || "0", 0, 3000);
  const error = [
    [d.largo, largo],
    [d.separacion, sep],
    [d.hebilla, hebilla],
    [d.agujeros, agujeros],
  ].map(([t, r]) => (typeof t === "string" && t && typeof r === "object" && !r.ok ? r.error : null)).find(Boolean);

  let dibujo: { puntos: { x: number; y: number }[]; real: number; L: number; desde: number; hasta: number } | null = null;
  let problema = error ?? "";
  if (largo.ok && sep.ok && hebilla.ok && agujeros.ok) {
    const desde = hebilla.valor;
    const hasta = largo.valor - agujeros.valor;
    const util = hasta - desde;
    if (util <= 0) problema = "Las zonas prohibidas ocupan toda la tira. Achicalas.";
    else if (sep.valor > util) problema = "La separación no puede ser mayor que el largo libre.";
    else {
      const r = tachas(util, sep.valor);
      dibujo = {
        real: r.real,
        L: largo.valor,
        desde,
        hasta,
        puntos: Array.from({ length: r.cantidad }, (_, i) => ({ x: desde + i * r.real, y: 15 + (d.patron === "zigzag" ? (i % 2 ? 6 : -6) : 0) })),
      };
    }
  }

  return (
    <div className="space-y-6">
      <div className="no-imprimir panel grid gap-3 sm:grid-cols-2">
        <Texto etiqueta="Largo de la tira (mm)" modo="decimal" valor={d.largo} alCambiar={(v) => poner("largo", v)} />
        <Texto etiqueta="Separación (mm)" modo="decimal" valor={d.separacion} alCambiar={(v) => poner("separacion", v)} />
        <Texto etiqueta="Sin tachas al principio, por la hebilla (mm)" modo="decimal" valor={d.hebilla} alCambiar={(v) => poner("hebilla", v)} />
        <Texto etiqueta="Sin tachas al final, por los agujeros (mm)" modo="decimal" valor={d.agujeros} alCambiar={(v) => poner("agujeros", v)} />
        <fieldset className="flex gap-2">
          <legend className="font-bold">Patrón</legend>
          {(["linea", "zigzag"] as const).map((x) => (
            <label key={x} className="opcion">
              <input type="radio" name="patron" checked={d.patron === x} onChange={() => poner("patron", x)} />
              {x === "linea" ? "En línea" : "Zigzag"}
            </label>
          ))}
        </fieldset>
      </div>
      {problema && <p role="alert" className="font-bold">{problema}</p>}
      {dibujo && (
        <>
          <p className="text-2xl font-bold" role="status">
            {dibujo.puntos.length} tachas cada {numero(dibujo.real)} mm
          </p>
          <div className="no-imprimir flex flex-wrap items-center gap-3">
            <button type="button" className="boton boton-lleno" onClick={() => window.print()}>
              Imprimir a escala 1:1
            </button>
            <span>Imprimí en “Tamaño real” y medí la línea de control.</span>
          </div>
          <div className="tapete overflow-x-auto p-3 print:rounded-none print:border-0 print:bg-none print:p-0">
            <svg width="50mm" height="10mm" viewBox="0 0 50 10" className="block text-tinta" role="img" aria-label="Línea de control de 50 milímetros">
              <path d="M.2 2v4M.2 4h49.6M49.8 2v4" stroke="currentColor" strokeWidth=".4" fill="none" />
              <text x="25" y="9.5" fontSize="3.5" textAnchor="middle" fill="currentColor">
                50 mm
              </text>
            </svg>
            {Array.from({ length: Math.ceil(dibujo.L / TRAMO) }, (_, t) => {
              const ini = t * TRAMO;
              const fin = Math.min(dibujo.L, ini + TRAMO);
              return (
                <svg key={t} width={`${TRAMO}mm`} height="36mm" viewBox={`0 0 ${TRAMO} 36`} className="block max-w-none text-tinta print:break-inside-avoid" role="img" aria-label={`Tramo de ${ini} a ${fin} milímetros`}>
                  <rect x="0" y="0" width={fin - ini} height="30" fill="none" stroke="currentColor" strokeWidth=".4" />
                  <path d={`M0 15H${fin - ini}`} stroke="currentColor" strokeWidth=".2" strokeDasharray="2 2" />
                  {dibujo.puntos.filter((q) => q.x >= ini && (q.x < fin || fin === dibujo.L)).map((q) => (
                    <g key={q.x} stroke="currentColor" strokeWidth=".3" fill="none">
                      <circle cx={q.x - ini} cy={q.y} r="3" />
                      <path d={`M${q.x - ini - 1.5} ${q.y}h3M${q.x - ini} ${q.y - 1.5}v3`} />
                    </g>
                  ))}
                  <text x="0" y="35" fontSize="3.5" fill="currentColor">
                    {numero(ini)} a {numero(fin)} mm{t + 1 < Math.ceil(dibujo.L / TRAMO) ? " · seguí en el renglón siguiente" : ""}
                  </text>
                </svg>
              );
            })}
          </div>
        </>
      )}
      {!dibujo && !problema && <p>Cargá el largo y la separación para ver el dibujo.</p>}
    </div>
  );
}

/* ---------- Curso 2, clase 25: registro del mecanismo ---------- */

export function RegistroMecanismo() {
  const p = useProgreso() ?? vacio();
  const { actualizar } = useAcciones();
  const cambiar = (id: string, campo: "cintas" | "luz" | "cambio", v: string | boolean) =>
    actualizar((x) => void (x.mecanismo = x.mecanismo.map((m) => (m.id === id ? { ...m, [campo]: v } : m))));
  return (
    <section className="panel mb-6 space-y-3" aria-labelledby="mecanismo">
      <h2 id="mecanismo">Pruebas del mecanismo</h2>
      <p>Seguí el video y el molde; anotá cada intento.</p>
      {p.mecanismo.map((m, i) => (
        <div key={m.id} className="flex flex-wrap items-end gap-3">
          <Texto etiqueta={`Prueba ${i + 1}: largo de cintas (mm)`} modo="decimal" valor={m.cintas} alCambiar={(v) => cambiar(m.id, "cintas", v)} />
          <Texto etiqueta="Luz entre tapas (mm)" modo="decimal" valor={m.luz} alCambiar={(v) => cambiar(m.id, "luz", v)} />
          <Casilla etiqueta="Cambió de lado" valor={m.cambio} alCambiar={(v) => cambiar(m.id, "cambio", v)} />
        </div>
      ))}
      <button type="button" className="boton" onClick={() => actualizar((x) => void x.mecanismo.push({ id: nuevoId(), cintas: "", luz: "", cambio: false }))}>
        Agregar prueba
      </button>
    </section>
  );
}

/* ---------- Curso 3: receta de máquina ---------- */

export function SinMaquina() {
  const p = useProgreso() ?? vacio();
  const { actualizar } = useAcciones();
  return (
    <div className="panel">
      <Casilla etiqueta="No tengo máquina" valor={p.sinMaquina} alCambiar={(v) => actualizar((x) => void (x.sinMaquina = v))} />
      {p.sinMaquina && <p>Las clases 17 a 19 quedan como lectura, sin práctica obligatoria. El bolso y la mochila van a mano y llevan más horas. No cambia la aprobación.</p>}
    </div>
  );
}

const CAMPOS_MAQUINA = [
  ["capas", "Capas y espesor"],
  ["aguja", "Aguja"],
  ["hilo", "Hilo"],
  ["tension", "Tensión"],
  ["largo", "Largo de puntada"],
] as const;

export function RecetaMaquina() {
  const p = useProgreso() ?? vacio();
  const { actualizar } = useAcciones();
  return (
    <div className="space-y-6">
      <SinMaquina />
      <ul className="space-y-4">
        {p.maquina.map((m, i) => (
          <li key={m.id} className={`panel max-w-none space-y-3 ${m.receta ? "outline-3 outline-hilo" : ""}`}>
            <h3>
              Prueba {i + 1}
              {m.receta && " · Mi receta"}
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {CAMPOS_MAQUINA.map(([campo, etiqueta]) => (
                <Texto key={campo} etiqueta={etiqueta} valor={m[campo]} alCambiar={(v) => actualizar((x) => void (x.maquina = x.maquina.map((y) => (y.id === m.id ? { ...y, [campo]: v } : y))))} />
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="boton" aria-pressed={m.receta} onClick={() => actualizar((x) => void (x.maquina = x.maquina.map((y) => ({ ...y, receta: y.id === m.id && !m.receta }))))}>
                {m.receta ? "Quitar como mi receta" : "Marcar como mi receta"}
              </button>
              <button type="button" className="boton" onClick={() => confirm("¿Borrar esta prueba?") && actualizar((x) => void (x.maquina = x.maquina.filter((y) => y.id !== m.id)))}>
                Borrar prueba
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="boton boton-lleno" onClick={() => actualizar((x) => void x.maquina.push({ id: nuevoId(), capas: "", aguja: "", hilo: "", tension: "", largo: "", receta: false }))}>
        Agregar prueba
      </button>
    </div>
  );
}

/* ---------- Curso 3: fichas técnicas ---------- */

const piezaVacia = (): Pieza => ({ id: nuevoId(), pieza: "", cantidad: "1", ancho: "", alto: "", cuero: "", minutos: "" });
const num = (t: string) => {
  const r = leerNumero(t, 0, 100000, "");
  return r.ok ? r.valor : 0;
};
const superficieDe = (x: Pieza) => (num(x.ancho) * num(x.alto) * num(x.cantidad)) / 10000;

const CAMPOS_PIEZA = [
  ["pieza", "Pieza"],
  ["cantidad", "Cantidad"],
  ["ancho", "Ancho (mm)"],
  ["alto", "Alto (mm)"],
  ["cuero", "Cuero y espesor"],
  ["minutos", "Minutos"],
] as const;

export function Fichas() {
  const { ruta } = useCurso();
  const p = useProgreso() ?? vacio();
  const { actualizar } = useAcciones();
  const [imprimir, setImprimir] = useState<string | null>(null);
  const cambiar = (id: string, f: (x: Ficha) => Ficha) => actualizar((x) => void (x.fichas = x.fichas.map((y) => (y.id === id ? f(y) : y))));

  useEffect(() => {
    if (!imprimir) return;
    window.print();
    const volver = () => setImprimir(null);
    window.addEventListener("afterprint", volver, { once: true });
    return () => window.removeEventListener("afterprint", volver);
  }, [imprimir]);

  return (
    <div className="space-y-6">
      <button type="button" className="boton boton-lleno no-imprimir" onClick={() => actualizar((x) => void x.fichas.push({ id: nuevoId(), nombre: "", piezas: [piezaVacia()] }))}>
        Nueva ficha
      </button>
      {p.fichas.map((f) => {
        const dm2 = f.piezas.reduce((s, x) => s + superficieDe(x), 0);
        const minutos = f.piezas.reduce((s, x) => s + num(x.minutos), 0);
        return (
          <section key={f.id} className={`panel space-y-4 ${imprimir && imprimir !== f.id ? "print:hidden" : ""}`}>
            <Texto etiqueta="Nombre del modelo" valor={f.nombre} alCambiar={(v) => cambiar(f.id, (y) => ({ ...y, nombre: v }))} />
            {f.piezas.map((z) => (
              <div key={z.id} className="grid grid-cols-2 gap-2 border-b border-linea pb-3 sm:grid-cols-3 lg:grid-cols-7 print:grid-cols-7">
                {CAMPOS_PIEZA.map(([campo, etiqueta]) => (
                  <Texto key={campo} etiqueta={etiqueta} valor={z[campo]} alCambiar={(v) => cambiar(f.id, (y) => ({ ...y, piezas: y.piezas.map((w) => (w.id === z.id ? { ...w, [campo]: v } : w)) }))} />
                ))}
                <button type="button" className="boton no-imprimir self-end" onClick={() => cambiar(f.id, (y) => ({ ...y, piezas: y.piezas.filter((w) => w.id !== z.id) }))}>
                  Quitar
                </button>
              </div>
            ))}
            <p className="text-xl font-bold" role="status">
              Superficie: {numero(dm2)} dm² · Tiempo: {numero(minutos)} min
            </p>
            <div className="no-imprimir flex flex-wrap gap-3">
              <button type="button" className="boton" onClick={() => cambiar(f.id, (y) => ({ ...y, piezas: [...y.piezas, piezaVacia()] }))}>
                Agregar pieza
              </button>
              <Link className="boton" href={ruta(`/herramientas/?superficie=${encodeURIComponent(String(Math.round(dm2 * 100) / 100).replace(".", ","))}&horas=${encodeURIComponent(String(Math.round((minutos / 60) * 100) / 100).replace(".", ","))}`)}>
                Llevar a las calculadoras
              </Link>
              <button type="button" className="boton" onClick={() => actualizar((x) => void x.fichas.push({ ...f, id: nuevoId(), nombre: `${f.nombre} (copia)`, piezas: f.piezas.map((w) => ({ ...w, id: nuevoId() })) }))}>
                Duplicar
              </button>
              <button type="button" className="boton" onClick={() => setImprimir(f.id)}>
                Imprimir
              </button>
              <button type="button" className="boton" onClick={() => confirm("¿Borrar esta ficha?") && actualizar((x) => void (x.fichas = x.fichas.filter((y) => y.id !== f.id)))}>
                Borrar ficha
              </button>
            </div>
          </section>
        );
      })}
      {!p.fichas.length && <p className="tapete max-w-none p-10 text-center">Todavía no hay fichas. Una ficha por modelo.</p>}
    </div>
  );
}

/* ---------- Curso 3: tablero de la serie ---------- */

const ETAPAS = ["Corte", "Armado", "Costura", "Terminación"];
const PIEZAS = [1, 2, 3, 4, 5];

export function TableroSerie() {
  const p = useProgreso() ?? vacio();
  const { actualizar } = useAcciones();
  const s = p.serie;
  const corre = Object.values(s.crono).some((c) => c.desde !== null);
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    if (!corre) return;
    const id = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(id);
  }, [corre]);

  return (
    <section aria-labelledby="serie" className="space-y-4">
      <h2 id="serie">Tablero de la serie</h2>
      {ETAPAS.map((etapa) => {
        const c = s.crono[etapa] ?? { acumulado: 0, desde: null };
        return (
          <fieldset key={etapa} className="panel">
            <legend className="sr-only">{etapa}</legend>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3>{etapa}</h3>
              <span className="font-serif text-2xl font-bold tabular-nums" role="timer">
                {reloj(transcurrido(c, ahora))}
              </span>
              <button
                type="button"
                className="boton"
                onClick={() => {
                  const t = Date.now();
                  setAhora(t);
                  actualizar((x) => void (x.serie.crono[etapa] = c.desde === null ? { ...c, desde: t } : pausar(c, t)));
                }}
              >
                {c.desde === null ? "Contar tiempo" : "Pausar"}
              </button>
              <button type="button" className="boton" onClick={() => confirm(`¿Poner en cero ${etapa}?`) && actualizar((x) => void delete x.serie.crono[etapa])}>
                Reiniciar
              </button>
            </div>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {PIEZAS.map((n) => {
                const k = `${n}-${etapa}`;
                return (
                  <label key={n} className="opcion flex-col justify-center gap-1! px-1!">
                    <input type="checkbox" checked={s.hechas.includes(k)} onChange={(e) => {
                      const v = e.target.checked;
                      actualizar((x) => void (x.serie.hechas = v ? [...x.serie.hechas, k] : x.serie.hechas.filter((y) => y !== k)));
                    }} />
                    <span className="text-sm">Pieza {n}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      <div className="panel">
        <h3>Control de calidad</h3>
        {PIEZAS.map((n) => (
          <div key={n} role="radiogroup" aria-label={`Pieza ${n}`} className="mt-2 grid grid-cols-[auto_1fr_1fr] items-center gap-2 sm:max-w-md">
            <span className="font-bold sm:w-20">Pieza {n}</span>
            {[true, false].map((v) => (
              <label key={String(v)} className="opcion max-sm:gap-2 max-sm:px-2">
                <input type="radio" name={`calidad-${n}`} checked={s.calidad[n] === v} onChange={() => actualizar((x) => void (x.serie.calidad[n] = v))} />
                {v ? "Pasa" : "No pasa"}
              </label>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
