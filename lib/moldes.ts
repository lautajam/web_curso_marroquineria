// Solo servidor: PDF de moldes en public/moldes, de MAKESUPPLY, incluidos con permiso del autor.
import { existsSync } from "node:fs";
import { join } from "node:path";

type Archivos = [archivo: string, texto: string][];
const TARJETERO: Archivos = [["tarjetero.pdf", "Abrir molde (PDF)"]];
const FUNDA: Archivos = [["funda-libreta.pdf", "Abrir molde (PDF)"]];

// El curso 2 reusa dos moldes del curso 1 (misma página del autor).
const ARCHIVOS: Record<string, Archivos> = {
  "cuero1.P1": [["llavero.pdf", "Abrir molde (PDF)"]],
  "cuero1.P2": TARJETERO,
  "cuero1.P3": [
    ["estuche-un-mazo.pdf", "Molde para un mazo (PDF)"],
    ["estuche-dos-mazos.pdf", "Molde para dos mazos (PDF)"],
  ],
  "cuero1.P4": FUNDA,
  "cuero1.P5": [["billetera.pdf", "Abrir molde (PDF)"]],
  "cuero2.P2": TARJETERO,
  "cuero2.P3": FUNDA,
};

export function moldesLocales(slug: string, id: string) {
  return (ARCHIVOS[`${slug}.${id}`] ?? [])
    .filter(([a]) => existsSync(join(process.cwd(), "public", "moldes", a)))
    .map(([a, texto]) => ({ href: `/moldes/${a}`, texto }));
}
