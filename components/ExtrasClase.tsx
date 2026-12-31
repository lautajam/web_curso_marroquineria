"use client";

import Link from "next/link";
import { CalculadoraTrenza } from "./Calculadoras";
import { RegistroMecanismo } from "./Propias";
import { CLASES_A_MANO, CLASES_MAQUINA } from "@/lib/avisos";
import { useCurso } from "@/lib/contexto";
import { useProgreso } from "@/lib/progreso";

/** Lo que tienen de propio algunas clases de los cursos 2 y 3. */
export function ExtrasClase({ n }: { n: number }) {
  const { slug, ruta } = useCurso();
  const sinMaquina = useProgreso()?.sinMaquina;
  const acceso = (href: string, texto: string) => (
    <Link className="boton mb-6" href={ruta(href)}>
      {texto}
    </Link>
  );

  if (slug === "cuero2") {
    if (n >= 5 && n <= 8) return acceso("/carta-de-colores/", "Abrir la carta de colores");
    if (n === 25) return <RegistroMecanismo />;
    return null;
  }
  if (slug !== "cuero3") return null;
  return (
    <>
      {sinMaquina && CLASES_MAQUINA.includes(n) && <p className="panel mb-6 max-w-none">No tenés máquina: esta clase es de lectura, sin práctica obligatoria.</p>}
      {sinMaquina && CLASES_A_MANO.includes(n) && <p className="panel mb-6 max-w-none">No tenés máquina: esta pieza va a mano y lleva más horas.</p>}
      {CLASES_MAQUINA.includes(n) && acceso("/maquina/", "Abrir mi receta de máquina")}
      {n === 10 && (
        <section className="mb-6" aria-label="Mi factor de trenza">
          <h2 className="mb-3">Mi factor de trenza</h2>
          <CalculadoraTrenza />
        </section>
      )}
      {n === 29 && acceso("/fichas/", "Abrir las fichas técnicas")}
      {n >= 30 && n <= 32 && acceso("/proyecto/P6/", "Abrir el tablero de la serie")}
    </>
  );
}
