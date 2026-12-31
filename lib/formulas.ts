export type Lectura = { ok: true; valor: number } | { ok: false; error: string };

/** Unidades de largo en las que se puede escribir, y cuántos milímetros es cada una. */
export const UNIDADES = { mm: 1, cm: 10, m: 1000 } as const;
export type Unidad = keyof typeof UNIDADES;

/** Con más decimales: 92 mm son 0,092 m y no se puede perder. */
const fino = (x: number) => x.toLocaleString("es-AR", { maximumFractionDigits: 4 });

/** Un largo guardado en mm, escrito en la unidad elegida. */
export const en = (mm: number, u: Unidad = "mm") => `${fino(Math.round((mm / UNIDADES[u]) * 10000) / 10000)} ${u}`;

/** El resultado: en mm se pasa solo a cm cuando es largo; en las otras, se respeta la elegida. */
export const largoEn = (mm: number, u: Unidad = "mm") => (u === "mm" ? medida(mm) : en(mm, u));

/** Lee un número escrito a mano: acepta coma o punto como decimal. */
export function leerNumero(texto: string, min: number, max: number, unidad = "mm"): Lectura {
  const t = texto.trim().replace(",", ".");
  if (t === "") return { ok: false, error: unidad === "mm" ? "Escribí una medida en milímetros." : "Escribí un número." };
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(t))
    return { ok: false, error: "Usá solo números, por ejemplo 92 o 92,5." };
  const valor = Number(t);
  if (valor < 0 || (valor === 0 && min > 0))
    return { ok: false, error: min > 0 ? "La medida tiene que ser mayor que cero." : "No puede ser negativo." };
  const u = unidad ? ` ${unidad}` : "";
  if (valor < min) return { ok: false, error: `Es muy chico: poné al menos ${fino(min)}${u}.` };
  if (valor > max)
    return {
      ok: false,
      error: `Es demasiado grande: poné hasta ${fino(max)}${u}.${unidad in UNIDADES ? " Revisá la unidad." : ""}`,
    };
  return { ok: true, valor };
}

export const RANGOS = {
  hilo: [1, 10000],
  puntadas: [4, 10000],
  cinturon: [400, 2000],
} as const;

export const numero = (x: number) => (Math.round(x * 100) / 100).toLocaleString("es-AR");

/** Un largo para leer: en centímetros cuando pasa de 1000 mm. */
export const medida = (mm: number) => (mm > 1000 ? `${numero(mm / 10)} cm` : `${numero(mm)} mm`);

export function hilo(costura: number, u: Unidad = "mm") {
  const largo = costura * 5 + 200;
  return {
    largo,
    dosTramos: largo > 1500,
    cuenta: `${en(costura, u)} × 5 + ${en(200, u)} = ${largoEn(largo, u)}`,
  };
}

export function puntadas(costura: number, u: Unidad = "mm") {
  const cantidad = costura / 4;
  const exacto = Number.isInteger(cantidad);
  const opciones = exacto
    ? []
    : [Math.floor(cantidad), Math.ceil(cantidad)].map((p) => ({ costura: p * 4, puntadas: p }));
  return { exacto, cantidad, opciones, cuenta: u === "mm" ? `${numero(costura)} mm ÷ 4 = ${numero(cantidad)}` : `${en(costura, u)} ÷ ${en(4, u)} = ${numero(cantidad)}` };
}

export function cinturon(m: number, u: Unidad = "mm") {
  const largo = m + 210;
  const agujeros = [-50, -25, 0, 25, 50].map((d) => m + d);
  return { largo, agujeros, cuenta: `${en(m, u)} + ${en(210, u)} = ${largoEn(largo, u)}` };
}

// Curso 2
export function tachas(largo: number, separacion: number, u: Unidad = "mm") {
  const espacios = Math.max(1, Math.round(largo / separacion));
  const real = largo / espacios;
  return {
    espacios,
    cantidad: espacios + 1,
    real,
    cuenta: `${en(largo, u)} ÷ ${en(separacion, u)} = ${numero(largo / separacion)}, redondeado ${espacios} espacios; ${en(largo, u)} ÷ ${espacios} = ${en(real, u)}`,
  };
}

/** El JSON usa 3,1416 como valor de pi. */
export function fuelle(alto: number, ancho: number, radio: number, u: Unidad = "mm") {
  const largo = 2 * (alto - radio) + (ancho - 2 * radio) + 3.1416 * radio;
  const v = (x: number) => en(x, u);
  return {
    largo,
    cortar: largo + 20,
    cuenta: `2 × (${v(alto)} − ${v(radio)}) + (${v(ancho)} − 2 × ${v(radio)}) + 3,1416 × ${v(radio)} = ${largoEn(Math.round(largo * 10) / 10, u)}`,
  };
}

// Curso 3
export function trenza(largo: number, factor: number, puntas: number, u: Unidad = "mm") {
  const tiento = largo * factor + 100 * puntas;
  return { tiento, cuenta: `${en(largo, u)} × ${numero(factor)} + ${en(100, u)} × ${numero(puntas)} = ${largoEn(tiento, u)}` };
}

export function superficie(dm2: number, desperdicio: number) {
  const total = dm2 * (1 + desperdicio / 100);
  return { total, m2: total / 100, cuenta: `${numero(dm2)} dm² × (1 + ${numero(desperdicio)} ÷ 100) = ${numero(total)} dm²` };
}

export function costo(cuero: number, insumos: number, horas: number, valorHora: number, fijos: number) {
  const trabajo = horas * valorHora;
  return {
    total: cuero + insumos + trabajo + fijos,
    trabajo,
    cuenta: `${numero(cuero)} + ${numero(insumos)} + ${numero(horas)} × ${numero(valorHora)} + ${numero(fijos)} = ${numero(cuero + insumos + trabajo + fijos)}`,
  };
}

export function precio(total: number, margen: number) {
  const valor = total / (1 - margen / 100);
  return { valor, cuenta: `${numero(total)} ÷ (1 − ${numero(margen)} ÷ 100) = ${numero(valor)}` };
}
