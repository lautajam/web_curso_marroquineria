"use client";

import { useState, useSyncExternalStore } from "react";
import { Ilustracion } from "./Ilustraciones";
import { useCurso } from "@/lib/contexto";
import * as F from "@/lib/formulas";
import { useAcciones, useProgreso } from "@/lib/progreso";

const { numero } = F;

/** `ayuda` dice qué medir; `ejemplo` se muestra en el casillero vacío (los largos, en mm). */
type Campo = { id: string; texto: string; unidad?: string; min: number; max: number; ayuda?: string; ejemplo?: number };
type Salida = { titulo: React.ReactNode; cuenta: string; extra?: React.ReactNode; error?: string };
type Def = {
  campos: Campo[];
  regla: string | ((u: F.Unidad) => string);
  espera: string;
  /** Las medidas llegan siempre en mm; `u` es la unidad en la que se muestran. */
  calcular: (v: Record<string, number>, u: F.Unidad) => Salida;
  dibujo: (v: Record<string, number> | null, u: F.Unidad) => React.ReactNode;
  alCambiar?: (id: string, valor: string) => void;
};

const mm = (id: string, texto: string, min = 1, max = 10000): Campo => ({ id, texto, unidad: "mm", min, max });
const plata = (id: string, texto: string): Campo => ({ id, texto, unidad: "$", min: 0, max: 1e9 });
const redondo = (x: number) => Math.round(x * 100) / 100;

/**
 * Una sola tarjeta: se escribe, el resultado sale ahí mismo y al lado queda el dibujo.
 * `dentro`: cuando ya está metida en un recuadro, va sin recuadro propio.
 */
function Calculadora({ prefijo, def, iniciales = {}, dentro = false }: { prefijo: string; def: Def; iniciales?: Record<string, string>; dentro?: boolean }) {
  const [textos, setTextos] = useState(iniciales);
  const [u, setU] = useState<F.Unidad>("mm");
  // Los largos se pueden escribir en mm, cm o m: se validan en la unidad elegida y se calculan en mm.
  const primerLargo = def.campos.find((c) => c.unidad === "mm")?.id;
  const lecturas = def.campos.map((c) => {
    const t = textos[c.id] ?? "";
    if (c.unidad !== "mm") return { c, t, r: F.leerNumero(t, c.min, c.max, c.unidad ?? "") };
    const f = F.UNIDADES[u];
    const r = F.leerNumero(t, c.min / f, c.max / f, u);
    return { c, t, r: r.ok ? { ok: true as const, valor: Math.round(r.valor * f * 10000) / 10000 } : r };
  });
  const completo = lecturas.every((l) => l.r.ok);
  const valores = completo ? Object.fromEntries(lecturas.map((l) => [l.c.id, l.r.ok ? l.r.valor : 0])) : null;
  const salida = valores ? def.calcular(valores, u) : null;
  const poner = (id: string, valor: string) => {
    setTextos((x) => ({ ...x, [id]: valor }));
    def.alCambiar?.(id, valor);
  };
  return (
    <div className={`grid gap-5 md:grid-cols-2 md:gap-8 ${dentro ? "lg:h-full" : "panel"}`}>
      <div>
        <div className={`grid content-start gap-3 ${def.campos.length > 2 ? "sm:grid-cols-2" : ""}`}>
          {lecturas.map(({ c, t, r }) => {
            const mal = t.trim() !== "" && !r.ok;
            const id = `${prefijo}-${c.id}`;
            return (
              <div key={c.id} className={c.id === primerLargo ? "sm:col-span-2" : ""}>
                <label htmlFor={id} className="block text-sm font-bold">
                  {c.texto}
                </label>
                {c.ayuda && (
                  <p id={`${id}-ayuda`} className="text-sm text-suave">
                    {c.ayuda}
                  </p>
                )}
                <div className="mt-1 flex items-center gap-2">
                  <input id={id} className="campo max-w-48 min-w-24 flex-1 text-xl font-bold tabular-nums" inputMode="decimal" autoComplete="off" placeholder={c.ejemplo === undefined ? "0" : `Ej.: ${c.unidad === "mm" ? F.en(c.ejemplo, u).split(" ")[0] : numero(c.ejemplo)}`} value={t} onChange={(e) => poner(c.id, e.target.value)} aria-invalid={mal} aria-describedby={[c.ayuda && `${id}-ayuda`, mal && `${id}-error`].filter(Boolean).join(" ") || undefined} />
                  {c.id === primerLargo ? (
                    <fieldset className="flex gap-0.5 rounded-xl bg-papel p-1">
                      <legend className="sr-only">Unidad de las medidas</legend>
                      {(Object.keys(F.UNIDADES) as F.Unidad[]).map((x) => (
                        <label key={x} className="grid min-h-9 min-w-11 cursor-pointer place-items-center rounded-lg px-2 text-sm font-bold has-checked:bg-cuero has-checked:text-sobre-cuero has-focus-visible:outline-2 has-focus-visible:outline-hilo">
                          <input type="radio" className="sr-only" name={`${prefijo}-unidad`} checked={u === x} onChange={() => setU(x)} />
                          {x}
                        </label>
                      ))}
                    </fieldset>
                  ) : (
                    <span className="text-suave">{c.unidad === "mm" ? u : c.unidad}</span>
                  )}
                </div>
                {mal && !r.ok && (
                  <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-bold">
                    {r.error}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-5 border-t border-linea pt-4" aria-live="polite">
          {salida?.error ? (
            <p className="font-bold">{salida.error}</p>
          ) : salida ? (
            <div className="space-y-2">
              <p className="font-serif text-[1.35rem] font-bold text-cuero-texto">{salida.titulo}</p>
              <p className="text-suave tabular-nums">{salida.cuenta}</p>
              {salida.extra}
            </div>
          ) : (
            <>
              <p>{def.espera}</p>
              <p className="mt-1 text-sm text-suave">{typeof def.regla === "function" ? def.regla(u) : def.regla}</p>
            </>
          )}
        </div>
      </div>
      {/* El dibujo no empuja el alto: la tarjeta mide lo que miden los datos y el resultado. */}
      <div className="tapete relative min-h-44 md:min-h-0">
        <div className="absolute inset-0 flex flex-col items-center justify-center p-3">{def.dibujo(salida && !salida.error ? valores : null, u)}</div>
      </div>
    </div>
  );
}

const svg = "h-full min-h-0 w-full max-w-md";

function Carretel({ dos }: { dos: boolean }) {
  return (
    <svg viewBox="0 0 320 130" className={svg} aria-hidden="true">
      <rect x="28" y="18" width="84" height="16" rx="6" fill="#d29460" />
      <rect x="38" y="34" width="64" height="62" fill="#f4eee3" />
      {[42, 50, 58, 66, 74, 82, 90].map((y) => (
        <path key={y} d={`M38 ${y}q32 8 64 0`} fill="none" stroke="#b9ad99" strokeWidth="2.5" />
      ))}
      <rect x="28" y="96" width="84" height="16" rx="6" fill="#ac6531" />
      <path d="M102 62c40-6 40 44 86 30s44-52 98-38" fill="none" stroke="var(--cuero-texto)" strokeWidth="4" strokeLinecap="round" />
      {dos && <path d="M102 82c36 8 52 34 96 26s52-24 90-12" fill="none" stroke="var(--cuero-texto)" strokeWidth="4" strokeLinecap="round" />}
    </svg>
  );
}

function Costurita({ cantidad }: { cantidad: number }) {
  const n = Math.max(0, Math.min(24, Math.floor(cantidad)));
  const paso = 280 / Math.max(n, 12);
  return (
    <svg viewBox="0 0 320 90" className={svg} aria-hidden="true">
      <rect x="6" y="20" width="308" height="56" rx="14" fill="#6f3a18" />
      <rect x="6" y="14" width="308" height="56" rx="14" fill="#ac6531" />
      {Array.from({ length: n || 12 }, (_, i) => (
        <path key={i} d={`M${20 + i * paso} 47l${paso * 0.62}-10`} stroke={n ? "#fff8ee" : "#3a1f0c"} strokeWidth={n ? 4 : 3} strokeDasharray={n ? undefined : "1 6"} strokeLinecap="round" />
      ))}
    </svg>
  );
}

/** Plano sin escala: hebilla, pasador, doblez, los cinco agujeros y la cota M. */
function Tira({ m, agujeros, u }: { m?: number; agujeros?: number[]; u: F.Unidad }) {
  const corto = (x: number) => F.en(x, u).split(" ")[0];
  const xs = [220, 260, 300, 340, 380];
  return (
    <svg
      viewBox="0 0 460 170"
      className="h-full min-h-0 w-full max-w-xl"
      role="img"
      aria-label={agujeros ? `Cinturón con cinco agujeros a ${agujeros.map((x) => F.en(x, u)).join(", ")} de la hebilla` : "Plano del cinturón: la hebilla y cinco agujeros"}
    >
      <rect x="62" y="56" width="340" height="42" fill="#a8622f" />
      <path d="M402 56l40 21-40 21z" fill="#a8622f" />
      <path d="M118 63H398L424 77 398 91H118" fill="none" stroke="#f4e3d0" strokeWidth="1.5" strokeDasharray="6 5" />
      <rect x="28" y="44" width="50" height="66" rx="12" fill="none" stroke="#b9b2a8" strokeWidth="8" />
      <path d="M76 77H36" stroke="#d8d2c8" strokeWidth="6" strokeLinecap="round" />
      <rect x="98" y="50" width="16" height="54" rx="5" fill="#74401e" />
      {xs.map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="77" r={i === 2 ? 7 : 5} fill="#1c1210" />
          {agujeros && (
            <text x={x} y="38" textAnchor="middle" fontSize="19" fontWeight={i === 2 ? 700 : 400} fill="currentColor">
              {corto(agujeros[i])}
            </text>
          )}
        </g>
      ))}
      <g stroke="currentColor" strokeWidth="1.2" opacity="0.7">
        <path d="M78 110v34M300 90v54" strokeDasharray="4 4" />
        <path d="M78 136H300M84 131l-6 5 6 5M294 131l6 5-6 5" fill="none" />
      </g>
      <text x="189" y="128" textAnchor="middle" fontSize="18" fill="currentColor">
        {m === undefined ? "tu medida" : F.en(m, u)}
      </text>
      <text x="78" y="162" textAnchor="middle" fontSize="18" fill="currentColor">
        hebilla
      </text>
      <text x="300" y="162" textAnchor="middle" fontSize="18" fill="currentColor">
        agujero que usás
      </text>
    </svg>
  );
}

function TiraTachas({ cantidad }: { cantidad: number }) {
  const n = Math.min(cantidad || 9, 60);
  return (
    <svg viewBox="0 0 400 60" className="h-auto w-full" role="img" aria-label={cantidad ? `Tira con ${cantidad} tachas` : "Tira de cuero"}>
      <rect x="2" y="12" width="396" height="36" rx="10" fill="#ac6531" />
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={18 + (364 * i) / Math.max(1, n - 1)} cy="30" r={Math.min(8, 150 / n)} fill={cantidad ? "#d8d2c8" : "#6f3a18"} />
      ))}
    </svg>
  );
}

function PanelFuelle({ v }: { v: Record<string, number> | null }) {
  const alto = v?.alto ?? 100;
  const ancho = v?.ancho ?? 120;
  const radio = v?.radio ?? 20;
  const k = Math.min(260 / ancho, 140 / alto);
  const [w, h, r] = [ancho * k, alto * k, radio * k];
  const x = (320 - w) / 2;
  return (
    <svg viewBox="0 0 320 180" className={svg} role="img" aria-label="Panel con el recorrido de la costura por los costados y la base">
      <rect x={x - 10} y="10" width={w + 20} height={h + 20} rx={r + 8} fill="#ac6531" />
      <path d={`M${x} 20v${h - r}q0 ${r} ${r} ${r}h${w - 2 * r}q${r} 0 ${r} ${-r}v${r - h}`} fill="none" stroke="#fff8ee" strokeWidth="3" strokeDasharray="8 5" />
    </svg>
  );
}

function Madeja() {
  return (
    <svg viewBox="0 0 320 100" className={svg} aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i} transform={`translate(${30 + i * 32} 0)`}>
          <path d="M0 25q30 0 34 26" fill="none" stroke="#d29460" strokeWidth="16" strokeLinecap="round" />
          <path d="M0 75q30 0 34-26" fill="none" stroke="#8c4c22" strokeWidth="16" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

function Hoja({ total }: { total: number }) {
  return (
    <svg viewBox="0 0 320 130" className={svg} aria-hidden="true">
      <path d="M40 20q60-14 120 0t120 0q-14 40 8 92-70 16-128 0t-120 4q18-50 0-96z" fill="#ac6531" />
      <rect x="92" y="38" width={total ? 130 : 90} height={total ? 60 : 44} fill="none" stroke="#fff8ee" strokeWidth="3" strokeDasharray="8 5" />
    </svg>
  );
}

/** Barra dividida en las cuatro partes del costo, con el valor escrito. */
function BarraCosto({ partes }: { partes: [string, number, string][] }) {
  const total = partes.reduce((s, p) => s + p[1], 0);
  return (
    <div className="w-full">
      <div className="flex h-8 gap-0.5 overflow-hidden rounded-lg bg-linea" aria-hidden="true">
        {partes.map(([nombre, valor, color]) => (
          <span key={nombre} style={{ flexGrow: total ? valor : 1, flexBasis: 0, background: total ? color : undefined }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap justify-center gap-x-4">
        {partes.map(([nombre, valor, color]) => (
          <li key={nombre} className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full" style={{ background: color }} />
            {nombre}: ${numero(valor)}
          </li>
        ))}
      </ul>
    </div>
  );
}

function useDefinicion(id: string, alPrecio: (costo: number) => void): Def {
  const { slug, curso } = useCurso();
  const { actualizar } = useAcciones();
  const nota = curso.formulas.find((f) => f.id === id)?.nota;

  const defs: Record<string, () => Def> = {
    hilo: () => ({
      campos: [{ ...mm("largo", "Largo de la costura", ...F.RANGOS.hilo), ayuda: "Medí la línea que vas a coser, de punta a punta.", ejemplo: 200 }],
      regla: (u) => `Costura × 5 + ${F.en(200, u)}`,
      espera: "Acá aparece cuánto hilo cortar.",
      calcular: (v, u) => {
        const r = F.hilo(v.largo, u);
        return { titulo: `Cortá ${F.largoEn(r.largo, u)} de hilo`, cuenta: r.cuenta, extra: r.dosTramos && <p className="rounded-lg bg-papel px-3 py-2 text-sm">Pasa de 150 cm: cosé en dos tramos.</p> };
      },
      dibujo: (v) => <Carretel dos={!!v && F.hilo(v.largo).dosTramos} />,
    }),
    puntadas: () => ({
      campos: [{ ...mm("largo", "Largo de la costura", ...F.RANGOS.puntadas), ayuda: "Medí la línea que vas a perforar, de punta a punta.", ejemplo: 92 }],
      regla: (u) => (u === "mm" ? "Costura ÷ 4" : `Costura ÷ ${F.en(4, u)}`),
      espera: "Acá aparece cuántas puntadas entran.",
      calcular: (v, u) => {
        const r = F.puntadas(v.largo, u);
        return {
          titulo: r.exacto ? `${numero(r.cantidad)} puntadas` : "No da un número entero",
          cuenta: r.cuenta,
          extra: !r.exacto && (
            <ul className="space-y-1">
              {r.opciones.map((o) => (
                <li key={o.costura} className="rounded-lg bg-papel px-3 py-2 text-sm">
                  Con {F.en(o.costura, u)} son {o.puntadas} puntadas
                </li>
              ))}
            </ul>
          ),
        };
      },
      dibujo: (v) => <Costurita cantidad={v ? v.largo / 4 : 0} />,
    }),
    cinturon: () => ({
      campos: [{ ...mm("m", "Medida de un cinturón que uses", ...F.RANGOS.cinturon), ayuda: "Desde la hebilla hasta el agujero en el que lo abrochás.", ejemplo: 900 }],
      regla: (u) => `Tu medida + ${F.en(210, u)}`,
      espera: "Acá aparecen el largo de la tira y los cinco agujeros.",
      calcular: (v, u) => {
        const r = F.cinturon(v.m, u);
        return {
          titulo: `La tira mide ${F.largoEn(r.largo, u)}`,
          cuenta: r.cuenta,
          extra: (
            <>
              <p>Agujeros desde la hebilla: {r.agujeros.map((x) => F.en(x, u)).join(" · ")}.</p>
              <p>{nota}</p>
            </>
          ),
        };
      },
      dibujo: (v, u) => <Tira m={v?.m} u={u} agujeros={v ? F.cinturon(v.m).agujeros : undefined} />,
    }),
    tachas: () => ({
      campos: [{ ...mm("largo", "De la primera a la última tacha", 1, 3000), ayuda: "De centro a centro.", ejemplo: 300 }, { ...mm("sep", "Separación que querés", 1, 3000), ayuda: "Cada cuánto va una tacha.", ejemplo: 25 }],
      regla: "Espacios = largo ÷ separación, redondeado. Tachas = espacios + 1.",
      espera: "Acá aparece cuántas tachas van y a qué distancia.",
      calcular: (v, u) => {
        if (v.sep > v.largo) return { titulo: "", cuenta: "", error: "La separación no puede ser mayor que el largo." };
        const r = F.tachas(v.largo, v.sep, u);
        return { titulo: `${r.cantidad} tachas cada ${F.en(Math.round(r.real * 100) / 100, u)}`, cuenta: r.cuenta, extra: <p>{nota}</p> };
      },
      dibujo: (v) => <TiraTachas cantidad={v ? F.tachas(v.largo, v.sep).cantidad : 0} />,
    }),
    fuelle: () => ({
      campos: [{ ...mm("alto", "Alto", 1, 2000), ayuda: "Del panel, sobre la costura.", ejemplo: 100 }, { ...mm("ancho", "Ancho", 1, 2000), ayuda: "Del panel, sobre la costura.", ejemplo: 120 }, { ...mm("radio", "Radio de las esquinas", 1, 1000), ayuda: "De la curva de abajo.", ejemplo: 20 }],
      regla: "Las medidas van sobre la línea de costura.",
      espera: "Acá aparece el largo del fuelle.",
      calcular: (v, u) => {
        if (v.radio > v.alto || v.radio > v.ancho / 2) return { titulo: "", cuenta: "", error: "El radio no puede ser mayor que el alto ni que la mitad del ancho." };
        const r = F.fuelle(v.alto, v.ancho, v.radio, u);
        return { titulo: `Cortá ${F.largoEn(Math.round(r.cortar * 10) / 10, u)}`, cuenta: `${r.cuenta}; se cortan ${F.en(20, u)} de más`, extra: <p>{nota}</p> };
      },
      dibujo: (v) => <PanelFuelle v={v} />,
    }),
    trenza: () => ({
      campos: [{ ...mm("largo", "Largo de la trenza terminada", 1, 5000), ayuda: "Cuánto querés que mida ya trenzada.", ejemplo: 200 }, { id: "factor", texto: "Tu factor de trenza", min: 0.5, max: 5 }, { id: "puntas", texto: "Puntas", min: 1, max: 24 }],
      regla: (u) => `Largo × factor + ${F.en(100, u)} por punta`,
      espera: "Medí tu factor en la clase 10 y cargalo acá: no hay un valor por defecto.",
      alCambiar: (campo, valor) => campo === "factor" && actualizar((p) => void (p.factor = valor)),
      calcular: (v, u) => {
        const r = F.trenza(v.largo, v.factor, v.puntas, u);
        return { titulo: `Cortá tientos de ${F.largoEn(r.tiento, u)}`, cuenta: r.cuenta };
      },
      dibujo: () => <Madeja />,
    }),
    superficie: () => ({
      campos: [{ id: "dm2", texto: "Superficie de las piezas", unidad: "dm²", min: 0.01, max: 10000, ayuda: "Sumá todas. Un cuadrado de 10 × 10 cm es 1 dm²." }, { id: "pct", texto: "Desperdicio", unidad: "%", min: 0, max: 200 }],
      regla: "Superficie × (1 + desperdicio ÷ 100). 100 × 100 mm es 1 dm².",
      espera: "Acá aparece cuánto cuero comprar.",
      calcular: (v) => {
        const r = F.superficie(v.dm2, v.pct);
        return { titulo: `${numero(r.total)} dm²`, cuenta: r.cuenta, extra: <p>Son {numero(r.m2)} m².</p> };
      },
      dibujo: (v) => <Hoja total={v ? v.dm2 : 0} />,
    }),
    costo: () => ({
      campos: [plata("cuero", "Cuero (con desperdicio)"), plata("insumos", "Herrajes e insumos"), { id: "horas", texto: "Horas", unidad: "h", min: 0, max: 10000 }, plata("hora", "Valor de tu hora"), plata("fijos", "Gastos fijos")],
      regla: "Cuero + insumos + horas × valor de la hora + fijos",
      espera: "Completá los cinco datos para ver el costo.",
      calcular: (v) => {
        const r = F.costo(v.cuero, v.insumos, v.horas, v.hora, v.fijos);
        return {
          titulo: `Te cuesta $${numero(r.total)}`,
          cuenta: r.cuenta,
          extra: (
            <button type="button" className="boton boton-lleno" onClick={() => alPrecio(redondo(r.total))}>
              Pasar a Precio
            </button>
          ),
        };
      },
      dibujo: (v) => (
        <BarraCosto
          partes={[
            ["Cuero", v?.cuero ?? 0, "#ac6531"],
            ["Insumos", v?.insumos ?? 0, "#8d867c"],
            ["Horas", v ? v.horas * v.hora : 0, "#2d62a3"],
            ["Fijos", v?.fijos ?? 0, "#6b7f4a"],
          ]}
        />
      ),
    }),
    precio: () => ({
      campos: [plata("costo", "Costo de la pieza"), { id: "margen", texto: "Margen sobre el precio", unidad: "%", min: 0, max: 99.99 }],
      regla: "Costo ÷ (1 − margen ÷ 100). El margen va de 0 a menos de 100.",
      espera: "Acá aparece el precio de venta.",
      calcular: (v) => {
        const r = F.precio(v.costo, v.margen);
        return { titulo: `Precio: $${numero(r.valor)}`, cuenta: r.cuenta, extra: <p>{nota}</p> };
      },
      dibujo: () => (
        <span className="block w-full max-w-40">
          <Ilustracion curso={slug} id="P6" />
        </span>
      ),
    }),
  };
  return defs[id]();
}

function Panel({ id, iniciales, dentro, alPrecio = () => {} }: { id: string; iniciales?: Record<string, string>; dentro?: boolean; alPrecio?: (c: number) => void }) {
  const def = useDefinicion(id, alPrecio);
  return <Calculadora prefijo={id} def={def} iniciales={iniciales} dentro={dentro} />;
}

// Estas dos van en las páginas de proyecto, ya dentro de un recuadro.
export const CalculadoraCinturon = () => <Panel id="cinturon" dentro />;

export function CalculadoraTrenza() {
  const factor = useProgreso()?.factor;
  if (factor === undefined) return <p className="min-h-80">Cargando tu factor…</p>;
  return <Panel id="trenza" iniciales={{ factor, puntas: "4" }} dentro />;
}

const PESTANAS: Record<string, [string, string]> = {
  hilo: ["Hilo", "¿Cuánto hilo corto?"],
  puntadas: ["Puntadas", "¿Cuántas entran?"],
  cinturon: ["Cinturón", "¿Cuánto mide la tira?"],
  tachas: ["Tachas", "¿Cuántas van?"],
  fuelle: ["Fuelle", "¿Cuánto corto?"],
  trenza: ["Tiento", "¿Qué largo corto?"],
  superficie: ["Cuero", "¿Cuánto compro?"],
  costo: ["Costo", "¿Cuánto me cuesta?"],
  precio: ["Precio", "¿A cuánto lo vendo?"],
};

function Pestanas({ busqueda }: { busqueda: string }) {
  const { curso } = useCurso();
  const factor = useProgreso()?.factor;
  const ids = curso.formulas.map((f) => f.id);
  const q = new URLSearchParams(busqueda);
  const dm2 = q.get("superficie");
  const [activa, setActiva] = useState(dm2 ? Math.max(0, ids.indexOf("superficie")) : 0);
  const [paraPrecio, setParaPrecio] = useState<number | null>(null);
  const horas = q.get("horas") ?? "";

  const iniciales = (id: string): Record<string, string> =>
    id === "superficie" && dm2
      ? { dm2 }
      : id === "costo"
        ? { horas }
        : id === "precio" && paraPrecio !== null
          ? { costo: String(paraPrecio).replace(".", ",") }
          : id === "trenza"
            ? { factor: factor ?? "" }
            : {};

  return (
    <>
      <div role="tablist" aria-label="Calculadoras" className="mb-4 flex flex-wrap gap-2">
        {ids.map((id, i) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={i === activa}
            aria-controls={`panel-${id}`}
            tabIndex={i === activa ? 0 : -1}
            className={`boton ${i === activa ? "boton-lleno" : ""}`}
            onClick={() => setActiva(i)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const j = (i + d + ids.length) % ids.length;
              setActiva(j);
              document.getElementById(`tab-${ids[j]}`)?.focus();
            }}
          >
            {PESTANAS[id][0]}
            <span className="sr-only">: {PESTANAS[id][1]}</span>
          </button>
        ))}
      </div>
      {ids.map((id, i) => (
        <div key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={i !== activa}>
          <Panel
            key={id === "precio" ? `p${paraPrecio}` : id === "trenza" ? `t${factor === undefined}` : id}
            id={id}
            iniciales={iniciales(id)}
            alPrecio={(c) => {
              setParaPrecio(c);
              setActiva(ids.indexOf("precio"));
            }}
          />
        </div>
      ))}
    </>
  );
}

const nada = () => () => {};

export function Calculadoras() {
  // Medidas que llegan desde las fichas técnicas.
  const busqueda = useSyncExternalStore(nada, () => window.location.search, () => "");
  return <Pestanas key={busqueda} busqueda={busqueda} />;
}
