// Solo servidor: PDF de moldes en public/moldes, de MAKESUPPLY, incluidos con permiso de cada autor.
import { existsSync } from "node:fs";
import { join } from "node:path";

type Archivos = [archivo: string, texto: string][];
const TARJETERO: Archivos = [["tarjetero.pdf", "Abrir molde (PDF)"]];
const FUNDA: Archivos = [["funda-libreta.pdf", "Abrir molde (PDF)"]];

// El curso 2 reusa dos moldes del curso 1 (misma página del autor).
// Los de intermedio/ y avanzado/ pesan mucho: no se guardan sin conexión hasta que se abren (sw-precache.mjs).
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
  "cuero2.P4": [["intermedio/billetera-vertical.pdf", "Abrir molde (PDF)"]],
  "cuero2.P5": [
    ["intermedio/estuche-cierre-chico.pdf", "Molde del estuche chico (PDF)"],
    ["intermedio/estuche-cierre-grande.pdf", "Molde del estuche grande (PDF)"],
  ],
  "cuero2.P6": [["intermedio/bolso-portamapas.pdf", "Abrir molde (PDF)"]],
  "cuero2.P7": [["intermedio/billetera-magica.pdf", "Abrir molde (PDF)"]],
  "cuero3.P1": [
    ["avanzado/cincelado-mariposa.pdf", "Mariposa (PDF)"],
    ["avanzado/cincelado-nudo-celta.pdf", "Nudo celta (PDF)"],
    ["avanzado/cincelado-rosa-de-los-vientos.pdf", "Rosa de los vientos (PDF)"],
    ["avanzado/cincelado-aguila.pdf", "Águila (PDF)"],
    ["avanzado/cincelado-faro.pdf", "Faro (PDF)"],
    ["avanzado/cincelado-paisaje-lunar.pdf", "Paisaje lunar (PDF)"],
    ["avanzado/cincelado-velero.pdf", "Velero (PDF)"],
    ["avanzado/cincelado-ancla.pdf", "Ancla (PDF)"],
    ["avanzado/cincelado-tigre.pdf", "Tigre (PDF)"],
  ],
  "cuero3.P3": [["avanzado/maletin.pdf", "Abrir molde (PDF)"]],
  "cuero3.P4": [
    ["avanzado/bolso-grande-a4.pdf", "Molde en hoja A4 (PDF)"],
    ["avanzado/bolso-grande-carta.pdf", "Molde en hoja carta (PDF)"],
  ],
  "cuero3.P5": [
    ["avanzado/mochila-instrucciones.pdf", "Instrucciones y molde completo (PDF)"],
    ["avanzado/mochila-a4.pdf", "Molde en hojas A4 (PDF)"],
    ["avanzado/mochila-carta.pdf", "Molde en hojas carta (PDF)"],
  ],
};

export function moldesLocales(slug: string, id: string) {
  return (ARCHIVOS[`${slug}.${id}`] ?? [])
    .filter(([a]) => existsSync(join(process.cwd(), "public", "moldes", a)))
    .map(([a, texto]) => ({ href: `/moldes/${a}`, texto }));
}
