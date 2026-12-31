"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CosturaChica } from "./Costura";
import { useCurso } from "@/lib/contexto";

import { hechas } from "@/lib/estado";
import { useProgreso } from "@/lib/progreso";

const secciones = [
  { href: "/", texto: "Hoy", tambien: ["/clase"], icono: "M4 11 12 4l8 7v9h-5v-6H9v6H4z" },
  { href: "/curso/", texto: "Curso", tambien: [], icono: "M5 5h14M5 12h14M5 19h14" },
  { href: "/proyectos/", texto: "Proyectos", tambien: ["/proyecto"], icono: "M4 8h16v12H4zM9 8V4h6v4" },
  { href: "/herramientas/", texto: "Herramientas", tambien: [], icono: "M4 18 18 4l2 2L6 20H4zM13 9l2 2M10 12l2 2" },
  {
    href: "/mas/",
    texto: "Más",
    tambien: ["/kit", "/cuestionarios", "/portfolio", "/recursos", "/seguridad", "/carta-de-colores", "/tachas", "/fichas", "/maquina"],
    icono: "M5 12h.1M12 12h.1M19 12h.1",
  },
];

function activa(ruta: string, s: (typeof secciones)[number]) {
  const base = s.href === "/" ? "/" : s.href.slice(0, -1);
  if (s.href === "/" ? ruta === "/" : ruta.startsWith(base)) return true;
  return s.tambien.some((t) => ruta === t || ruta.startsWith(t + "/"));
}

export function Encabezado() {
  const { curso, slug, ruta: a } = useCurso();
  const ruta = usePathname().slice(slug.length + 1) || "/";
  const p = useProgreso();
  const lista = p ? hechas(curso, p) : [];
  return (
    <header className="no-imprimir border-b border-linea bg-fondo">
      <div className="contenedor flex min-h-14 items-center justify-between gap-4 py-1 sm:min-h-16 sm:py-2">
        <Link href={a("/")} className="flex min-h-11 min-w-0 flex-1 flex-col justify-center text-hilo md:flex-none md:w-44 lg:w-64">
          <span className="mb-1 font-serif text-base font-bold text-tinta">{curso.titulo}</span>
          <CosturaChica hechas={lista} />
          <span className="sr-only">
            {lista.length} de {curso.clases.length} clases hechas. Ir a Hoy
          </span>
        </Link>
        <Link href="/" className="boton flex-none text-sm md:hidden">
          Cursos
        </Link>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex gap-1">
            <li>
              <Link href="/" className="flex min-h-12 items-center border-b-2 border-transparent px-2.5 text-base text-suave hover:text-tinta lg:px-3.5">
                Cursos
              </Link>
            </li>
            {secciones.map((s) => (
              <li key={s.href}>
                <Link
                  href={a(s.href)}
                  aria-current={activa(ruta, s) ? "page" : undefined}
                  className="flex min-h-12 items-center border-b-2 border-transparent px-2.5 text-base text-suave hover:text-tinta aria-[current=page]:border-cuero aria-[current=page]:font-bold aria-[current=page]:text-tinta lg:px-3.5"
                >
                  {s.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export function BarraInferior() {
  const { slug, ruta: a } = useCurso();
  const ruta = usePathname().slice(slug.length + 1) || "/";
  return (
    <nav aria-label="Principal" className="no-imprimir fixed inset-x-0 bottom-0 z-20 border-t border-linea bg-fondo md:hidden">
      <ul className="flex">
        {secciones.map((s) => (
          <li key={s.href} className="flex-auto">
            <Link
              href={a(s.href)}
              aria-current={activa(ruta, s) ? "page" : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[13px] text-suave aria-[current=page]:font-bold aria-[current=page]:text-cuero-texto"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={s.icono} />
              </svg>
              {s.texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
