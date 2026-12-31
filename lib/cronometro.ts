/** Cronómetro por marcas de tiempo: sigue contando bien en segundo plano o tras recargar. */
export type Crono = { acumulado: number; desde: number | null };

export const transcurrido = (c: Crono, ahora: number) =>
  c.acumulado + (c.desde === null ? 0 : Math.max(0, ahora - c.desde));

export function posicion(minutos: number[], ms: number) {
  let fin = 0;
  for (let i = 0; i < minutos.length; i++) {
    fin += minutos[i] * 60000;
    if (ms < fin) return { bloque: i, resta: fin - ms, fin, terminado: false };
  }
  return { bloque: minutos.length - 1, resta: 0, fin, terminado: true };
}

export const pausar = (c: Crono, ahora: number): Crono => ({ acumulado: transcurrido(c, ahora), desde: null });

export const saltear = (c: Crono, minutos: number[], ahora: number): Crono => ({
  acumulado: posicion(minutos, transcurrido(c, ahora)).fin,
  desde: c.desde === null ? null : ahora,
});

export function reloj(ms: number) {
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const dos = (x: number) => String(x).padStart(2, "0");
  return h ? `${h}:${dos(m)}:${dos(s % 60)}` : `${dos(m)}:${dos(s % 60)}`;
}
