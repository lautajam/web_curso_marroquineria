"use client";

/** Pantallas propias de los cursos 2 y 3: colores, tachas, mecanismo, máquina, fichas y serie. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { Fotos } from "./Fotos";
import { Imagen } from "./Imagen";
import { Lados, type Lado } from "./Lados";
import { Icono, Vacio } from "./Taller";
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
  const [abierta, setAbierta] = useState<string | null>(null);
  const agregar = () => {
    const id = nuevoId();
    actualizar((x) => void x.muestras.push({ id, tintura: "", manos: "", humedecida: false, destine: false }));
    setAbierta(id);
  };
  const boton = (
    <button type="button" className="boton boton-lleno" onClick={agregar}>
      Agregar muestra
    </button>
  );

  if (!p.muestras.length)
    return (
      <Vacio icono="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" titulo="Todavía no cargaste muestras" pasos={["Teñí un retazo y dejalo secar.", "Anotá la tintura y las manos.", "Sacale una foto y compará de a dos."]}>
        {boton}
      </Vacio>
    );

  const lados: Lado[] = p.muestras.map((m, i) => ({
    id: m.id,
    titulo: m.tintura || `Muestra ${i + 1}`,
    detalle: m.destine ? "Destiñe" : "No destiñe",
    marca: i + 1,
    cuerpo: (
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Texto etiqueta="Tintura" valor={m.tintura} alCambiar={(v) => cambiar(m.id, "tintura", v)} />
          <Texto etiqueta="Manos" modo="decimal" valor={m.manos} alCambiar={(v) => cambiar(m.id, "manos", v)} />
          <div className="flex flex-wrap gap-2 *:rounded-lg *:border *:border-linea *:px-3 *:text-sm">
            <Casilla etiqueta="Humedecí antes" valor={m.humedecida} alCambiar={(v) => cambiar(m.id, "humedecida", v)} />
            <Casilla etiqueta="Destiñe" valor={m.destine} alCambiar={(v) => cambiar(m.id, "destine", v)} />
            <Casilla etiqueta="Comparar (hasta dos)" valor={elegidas.includes(m.id)} alCambiar={(v) => setElegidas((e) => (v ? [...e.slice(-1), m.id] : e.filter((x) => x !== m.id)))} />
          </div>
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
        </div>
        <Fotos proyecto={`color/${m.id}`} titulo="Foto" max={1} />
      </div>
    ),
  }));
  if (comparadas.length === 2)
    lados.push({
      id: "comparar",
      titulo: "Comparación",
      detalle: "Las dos elegidas",
      marca: <Icono d="M12 4v16M4 6h5M4 18h5M4 6v12M15 6h5v12h-5" />,
      cuerpo: (
        <div className="grid grid-cols-2 gap-4">
          {comparadas.map((m) => {
            const f = fotoDe(m.id);
            return (
              <div key={m.id}>
                {f ? <Imagen blob={f.blob} alt={m.tintura || "Muestra"} className="h-52 w-full rounded-lg object-cover" /> : <p className="tapete grid h-52 place-items-center">Sin foto</p>}
                <p className="mt-2 font-bold">{m.tintura || "Sin nombre"}</p>
                <p>Manos: {m.manos || "—"}</p>
                <p>{m.humedecida ? "Humedecida antes" : "En seco"}</p>
                <p>{m.destine ? "Destiñe" : "No destiñe"}</p>
              </div>
            );
          })}
        </div>
      ),
    });

  return <Lados nombre="Muestras" lados={lados} pie={boton} elegido={abierta} alElegir={setAbierta} />;
}

/* ---------- Curso 2: diseñador de tachas ---------- */

const TRAMO = 180; // mm por renglón impreso: entra en una hoja A4.

/** `dentro`: cuando ya está metido en un recuadro, va sin recuadros propios. */
export function DisenadorTachas({ dentro = false }: { dentro?: boolean }) {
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
    <div className={`grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)] print:block ${dentro ? "lg:h-full lg:grid-rows-[minmax(0,1fr)]" : ""}`}>
      <div className={`no-imprimir grid content-start gap-2 lg:overflow-y-auto ${dentro ? "" : "panel p-3! lg:h-[27rem]"}`}>
        <div className="grid grid-cols-2 items-end gap-2">
          <Texto etiqueta="Largo de la tira (mm)" modo="decimal" valor={d.largo} alCambiar={(v) => poner("largo", v)} />
          <Texto etiqueta="Separación (mm)" modo="decimal" valor={d.separacion} alCambiar={(v) => poner("separacion", v)} />
          <Texto etiqueta="Libre junto a la hebilla (mm)" modo="decimal" valor={d.hebilla} alCambiar={(v) => poner("hebilla", v)} />
          <Texto etiqueta="Libre junto a los agujeros (mm)" modo="decimal" valor={d.agujeros} alCambiar={(v) => poner("agujeros", v)} />
        </div>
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
      <div className={`min-w-0 space-y-3 lg:overflow-auto print:h-auto print:overflow-visible print:border-0 print:p-0 print:shadow-none ${dentro ? "" : "panel lg:h-[27rem]"}`}>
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
            <div className="grid gap-2 sm:grid-cols-2 print:block">
            {Array.from({ length: Math.ceil(dibujo.L / TRAMO) }, (_, t) => {
              const ini = t * TRAMO;
              const fin = Math.min(dibujo.L, ini + TRAMO);
              return (
                <svg key={t} width={`${TRAMO}mm`} height="36mm" viewBox={`0 0 ${TRAMO} 36`} className="block h-auto w-full text-tinta print:h-[36mm] print:w-[180mm] print:max-w-none print:break-inside-avoid" role="img" aria-label={`Tramo de ${ini} a ${fin} milímetros`}>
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
          </div>
        </>
      )}
      {!dibujo && !problema && (
        <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
          <span aria-hidden="true" className="flex w-full max-w-sm items-center justify-between rounded-full border-2 border-dashed border-linea-fuerte px-5 py-3">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="h-3.5 w-3.5 rounded-full bg-cuero" />
            ))}
          </span>
          <h2>Tu patrón aparece acá</h2>
          <p className="text-suave">Cargá el largo de la tira y la separación entre tachas.</p>
        </div>
      )}
      </div>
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
    <div className={p.sinMaquina ? "panel py-2!" : ""}>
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
  const [abierta, setAbierta] = useState<string | null>(null);
  const agregar = () => {
    const id = nuevoId();
    actualizar((x) => void x.maquina.push({ id, capas: "", aguja: "", hilo: "", tension: "", largo: "", receta: false }));
    setAbierta(id);
  };
  const boton = (
    <button type="button" className="boton boton-lleno" onClick={agregar}>
      Agregar prueba
    </button>
  );
  return (
    <div className="space-y-4">
      <SinMaquina />
      {p.maquina.length ? (
        <Lados
          nombre="Pruebas"
          pie={boton}
          elegido={abierta}
          alElegir={setAbierta}
          lados={p.maquina.map((m, i) => ({
            id: m.id,
            titulo: `Prueba ${i + 1}`,
            detalle: m.receta ? "Mi receta" : m.capas || "Sin datos",
            marca: i + 1,
            lista: m.receta,
            cuerpo: (
              <div className="space-y-3">
                <div className="grid items-end gap-3 sm:grid-cols-3">
                  {CAMPOS_MAQUINA.map(([campo, etiqueta]) => (
                    <Texto key={campo} etiqueta={etiqueta} valor={m[campo]} alCambiar={(v) => actualizar((x) => void (x.maquina = x.maquina.map((y) => (y.id === m.id ? { ...y, [campo]: v } : y))))} />
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" className="boton boton-lleno" aria-pressed={m.receta} onClick={() => actualizar((x) => void (x.maquina = x.maquina.map((y) => ({ ...y, receta: y.id === m.id && !m.receta }))))}>
                    {m.receta ? "Quitar como mi receta" : "Marcar como mi receta"}
                  </button>
                  <button type="button" className="boton" onClick={() => confirm("¿Borrar esta prueba?") && actualizar((x) => void (x.maquina = x.maquina.filter((y) => y.id !== m.id)))}>
                    Borrar prueba
                  </button>
                </div>
              </div>
            ),
          }))}
        />
      ) : (
          <Vacio icono="M3 19h18M5 19v-4h14v4M7 15V6h12v9M7 9H5M16 15v-3" titulo="Todavía no anotaste pruebas" pasos={["Cosé un retazo con las mismas capas.", "Anotá aguja, hilo, tensión y largo.", "Marcá como receta la que salió bien."]}>
          {boton}
        </Vacio>
      )}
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
  const [abierta, setAbierta] = useState<string | null>(null);
  const cambiar = (id: string, f: (x: Ficha) => Ficha) => actualizar((x) => void (x.fichas = x.fichas.map((y) => (y.id === id ? f(y) : y))));
  const nueva = () => {
    const id = nuevoId();
    actualizar((x) => void x.fichas.push({ id, nombre: "", piezas: [piezaVacia()] }));
    setAbierta(id);
  };
  const boton = (
    <button type="button" className="boton boton-lleno no-imprimir" onClick={nueva}>
      Nueva ficha
    </button>
  );

  if (!p.fichas.length)
    return (
      <Vacio icono="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7" titulo="Todavía no hay fichas" pasos={["Una ficha por modelo.", "Cargá cada pieza con sus medidas y minutos.", "Llevá el total a las calculadoras."]}>
        {boton}
      </Vacio>
    );

  return (
    <Lados
      nombre="Fichas"
      angosto
      pie={boton}
      elegido={abierta}
      alElegir={setAbierta}
      lados={p.fichas.map((f, i) => {
        const dm2 = f.piezas.reduce((s, x) => s + superficieDe(x), 0);
        const minutos = f.piezas.reduce((s, x) => s + num(x.minutos), 0);
        return {
          id: f.id,
          titulo: f.nombre || `Ficha ${i + 1}`,
          detalle: `${f.piezas.length} ${f.piezas.length === 1 ? "pieza" : "piezas"}`,
          marca: i + 1,
          cuerpo: (
            <div className="space-y-3">
              <Texto etiqueta="Nombre del modelo" valor={f.nombre} alCambiar={(v) => cambiar(f.id, (y) => ({ ...y, nombre: v }))} />
              {f.piezas.map((z) => (
                <div key={z.id} className="grid grid-cols-2 gap-2 border-b border-linea pb-3 text-sm sm:grid-cols-3 xl:grid-cols-[2fr_1fr_1fr_1fr_1.5fr_1fr_auto] print:grid-cols-6">
                  {CAMPOS_PIEZA.map(([campo, etiqueta]) => (
                    <Texto key={campo} etiqueta={etiqueta} valor={z[campo]} alCambiar={(v) => cambiar(f.id, (y) => ({ ...y, piezas: y.piezas.map((w) => (w.id === z.id ? { ...w, [campo]: v } : w)) }))} />
                  ))}
                  <button type="button" className="boton no-imprimir self-end px-2!" aria-label="Quitar pieza" onClick={() => cambiar(f.id, (y) => ({ ...y, piezas: y.piezas.filter((w) => w.id !== z.id) }))}>
                    ✕
                  </button>
                </div>
              ))}
              <p className="text-xl font-bold" role="status">
                Superficie: {numero(dm2)} dm² · Tiempo: {numero(minutos)} min
              </p>
              <div className="no-imprimir flex flex-wrap gap-2">
                <button type="button" className="boton" onClick={() => cambiar(f.id, (y) => ({ ...y, piezas: [...y.piezas, piezaVacia()] }))}>
                  Agregar pieza
                </button>
                <Link className="boton" href={ruta(`/herramientas/?superficie=${encodeURIComponent(String(Math.round(dm2 * 100) / 100).replace(".", ","))}&horas=${encodeURIComponent(String(Math.round((minutos / 60) * 100) / 100).replace(".", ","))}`)}>
                  Llevar a las calculadoras
                </Link>
                <button type="button" className="boton" onClick={() => actualizar((x) => void x.fichas.push({ ...f, id: nuevoId(), nombre: `${f.nombre} (copia)`, piezas: f.piezas.map((w) => ({ ...w, id: nuevoId() })) }))}>
                  Duplicar
                </button>
                <button type="button" className="boton" onClick={() => window.print()}>
                  Imprimir
                </button>
                <button type="button" className="boton" onClick={() => confirm("¿Borrar esta ficha?") && actualizar((x) => void (x.fichas = x.fichas.filter((y) => y.id !== f.id)))}>
                  Borrar ficha
                </button>
              </div>
            </div>
          ),
        };
      })}
    />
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
    <section aria-labelledby="serie" className="space-y-3">
      <h2 id="serie">Tablero de la serie</h2>
      <div className="grid grid-cols-[1fr_repeat(5,2.75rem)] items-center gap-x-1 gap-y-1">
        <span />
        {PIEZAS.map((n) => (
          <span key={n} className="text-center text-sm font-bold">
            P{n}
          </span>
        ))}
        {ETAPAS.map((etapa) => {
          const c = s.crono[etapa] ?? { acumulado: 0, desde: null };
          return (
            <div key={etapa} className="contents">
              <div className="flex flex-wrap items-center gap-2 border-t border-linea pt-1">
                <span className="w-28 font-bold">{etapa}</span>
                <span className="w-16 font-bold tabular-nums" role="timer">
                  {reloj(transcurrido(c, ahora))}
                </span>
                <button
                  type="button"
                  className="boton text-sm"
                  aria-label={`${c.desde === null ? "Contar tiempo" : "Pausar"}: ${etapa}`}
                  onClick={() => {
                    const t = Date.now();
                    setAhora(t);
                    actualizar((x) => void (x.serie.crono[etapa] = c.desde === null ? { ...c, desde: t } : pausar(c, t)));
                  }}
                >
                  {c.desde === null ? "Contar" : "Pausar"}
                </button>
                <button type="button" className="boton px-2!" aria-label={`Poner en cero ${etapa}`} title="Poner en cero" onClick={() => confirm(`¿Poner en cero ${etapa}?`) && actualizar((x) => void delete x.serie.crono[etapa])}>
                  ↺
                </button>
              </div>
              {PIEZAS.map((n) => {
                const k = `${n}-${etapa}`;
                return (
                  <label key={n} className="grid h-9 cursor-pointer place-items-center">
                    <input
                      type="checkbox"
                      aria-label={`${etapa}, pieza ${n}`}
                      checked={s.hechas.includes(k)}
                      onChange={(e) => {
                        const v = e.target.checked;
                        actualizar((x) => void (x.serie.hechas = v ? [...x.serie.hechas, k] : x.serie.hechas.filter((y) => y !== k)));
                      }}
                    />
                  </label>
                );
              })}
            </div>
          );
        })}
      </div>
      <fieldset>
        <legend className="font-bold">Control de calidad</legend>
        <div className="mt-1 grid grid-cols-5 gap-2">
          {PIEZAS.map((n) => (
            <label key={n} className="text-sm">
              Pieza {n}
              <select
                className="campo"
                value={s.calidad[n] === undefined ? "" : s.calidad[n] ? "si" : "no"}
                onChange={(e) => {
                  const v = e.target.value;
                  actualizar((x) => void (v ? (x.serie.calidad[n] = v === "si") : delete x.serie.calidad[n]));
                }}
              >
                <option value="">—</option>
                <option value="si">Pasa</option>
                <option value="no">No pasa</option>
              </select>
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
