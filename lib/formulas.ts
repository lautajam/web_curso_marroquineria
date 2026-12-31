export type Lectura = { ok: true; valor: number } | { ok: false; error: string };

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
  if (valor < min) return { ok: false, error: `Es muy chico: poné al menos ${numero(min)}${u}.` };
  if (valor > max)
    return {
      ok: false,
      error: `Es demasiado grande: poné hasta ${numero(max)}${u}.${unidad === "mm" ? " Revisá que esté en milímetros." : ""}`,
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

export function hilo(costura: number) {
  const largo = costura * 5 + 200;
  return {
    largo,
    dosTramos: largo > 1500,
    cuenta: `${numero(costura)} mm × 5 + 200 mm = ${medida(largo)}`,
  };
}

export function puntadas(costura: number) {
  const cantidad = costura / 4;
  const exacto = Number.isInteger(cantidad);
  const opciones = exacto
    ? []
    : [Math.floor(cantidad), Math.ceil(cantidad)].map((p) => ({ costura: p * 4, puntadas: p }));
  return { exacto, cantidad, opciones, cuenta: `${numero(costura)} mm ÷ 4 = ${numero(cantidad)}` };
}

export function cinturon(m: number) {
  const largo = m + 210;
  const agujeros = [-50, -25, 0, 25, 50].map((d) => m + d);
  return { largo, agujeros, cuenta: `${numero(m)} mm + 210 mm = ${medida(largo)}` };
}

// Curso 2
export function tachas(largo: number, separacion: number) {
  const espacios = Math.max(1, Math.round(largo / separacion));
  const real = largo / espacios;
  return {
    espacios,
    cantidad: espacios + 1,
    real,
    cuenta: `${numero(largo)} mm ÷ ${numero(separacion)} mm = ${numero(largo / separacion)}, redondeado ${espacios} espacios; ${numero(largo)} ÷ ${espacios} = ${numero(real)} mm`,
  };
}

/** El JSON usa 3,1416 como valor de pi. */
export function fuelle(alto: number, ancho: number, radio: number) {
  const largo = 2 * (alto - radio) + (ancho - 2 * radio) + 3.1416 * radio;
  return {
    largo,
    cortar: largo + 20,
    cuenta: `2 × (${numero(alto)} − ${numero(radio)}) + (${numero(ancho)} − 2 × ${numero(radio)}) + 3,1416 × ${numero(radio)} = ${medida(Math.round(largo * 10) / 10)}`,
  };
}

// Curso 3
export function trenza(largo: number, factor: number, puntas: number) {
  const tiento = largo * factor + 100 * puntas;
  return { tiento, cuenta: `${numero(largo)} mm × ${numero(factor)} + 100 mm × ${numero(puntas)} = ${medida(tiento)}` };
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
