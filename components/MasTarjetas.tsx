"use client";

import Link from "next/link";
import { useCurso } from "@/lib/contexto";
import { estadoKit } from "@/lib/estado";
import { useProgreso, vacio } from "@/lib/progreso";
import { Icono } from "./Taller";

export type Acceso = { href: string; titulo: string; texto: string; icono: string };

/** Los accesos de «Más», cada uno con cómo va. */
export function MasTarjetas({ accesos }: { accesos: Acceso[] }) {
  const { curso, ruta } = useCurso();
  const guardado = useProgreso();
  const p = guardado ?? vacio();
  const cuantos = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
  const estado: Record<string, string> = {
    [ruta("/kit/")]: cuantos(curso.kit.filter((i) => estadoKit(p, i).estado !== "lo tengo").length, "cosa por conseguir", "cosas por conseguir"),
    [ruta("/cuestionarios/")]: `${curso.quiz.filter((q) => p.cuestionarios[q.unidad]).length} de ${curso.quiz.length} respondidos`,
    [ruta("/portfolio/")]: `${curso.proyectos.filter((x) => p.proyectos[x.id]?.historial.length).length} de ${curso.proyectos.length} piezas puntuadas`,
    [ruta("/recursos/")]: `${curso.glosario.length} palabras · ${Object.keys(curso.videos).length} videos`,
    [ruta("/seguridad/")]: cuantos(curso.seguridad.length, "regla", "reglas"),
    [ruta("/carta-de-colores/")]: cuantos(p.muestras.length, "muestra", "muestras"),
    [ruta("/tachas/")]: "Patrón a escala 1:1",
    [ruta("/fichas/")]: cuantos(p.fichas.length, "ficha", "fichas"),
    [ruta("/maquina/")]: cuantos(p.maquina.length, "prueba anotada", "pruebas anotadas"),
    "/ajustes/": "Se guardan solos",
  };
  return (
    // Siempre dos filas en la computadora: tres columnas con seis accesos, cuatro con ocho.
    <ul className={`contenedor grid gap-4 pt-4 sm:grid-cols-2 lg:auto-rows-[12.5rem] ${accesos.length > 6 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {accesos.map((a) => (
        <li key={a.href} className="max-w-none">
          <Link href={a.href} className="panel group flex h-full flex-col hover:border-cuero!">
            <span className="flex items-center gap-3">
              <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-cuero text-sobre-cuero">
                <Icono d={a.icono} className="h-6 w-6" />
              </span>
              <span className="titulo-item">{a.titulo}</span>
            </span>
            <span className="mt-3 block text-sm text-suave">{a.texto}</span>
            <span className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-linea-fuerte pt-2 text-sm font-bold text-cuero-texto">
              <span>{guardado ? estado[a.href] : "…"}</span>
              <span aria-hidden="true">→</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
