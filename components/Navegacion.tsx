"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Marca } from "./Taller";
import { useCurso } from "@/lib/contexto";

import { hechas } from "@/lib/estado";
import { useProgreso } from "@/lib/progreso";

const secciones = [
  { href: "/", texto: "Hoy", tambien: ["/clase"], icono: "M4 11 12 4l8 7v9h-5v-6H9v6H4z" },
  { href: "/curso/", texto: "Curso", tambien: [], icono: "M5 5h14M5 12h14M5 19h14" },
  { href: "/proyectos/", texto: "Proyectos", tambien: ["/proyecto"], icono: "M4 8h16v12H4zM9 8V4h6v4" },
  { href: "/herramientas/", texto: "Herramientas", tambien: [], icono: "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01" },
  {
    href: "/mas/",
    texto: "Más",
    tambien: ["/kit", "/cuestionarios", "/portfolio", "/recursos", "/seguridad", "/carta-de-colores", "/tachas", "/fichas", "/maquina"],
    icono: "M12 5v14M5 12h14",
  },
];

function activa(ruta: string, s: (typeof secciones)[number]) {
  const base = s.href === "/" ? "/" : s.href.slice(0, -1);
  if (s.href === "/" ? ruta === "/" : ruta.startsWith(base)) return true;
  return s.tambien.some((t) => ruta === t || ruta.startsWith(t + "/"));
}

function Icono({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

const TODOS = "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z";

export function Encabezado() {
  const { curso, slug, ruta: a } = useCurso();
  const ruta = usePathname().slice(slug.length + 1) || "/";
  const p = useProgreso();
  const lista = p ? hechas(curso, p) : [];
  const [nombre, ...nivel] = curso.titulo.split(" ");
  return (
    <header className="no-imprimir border-b border-linea bg-superficie shadow-sm">
      <div className="contenedor flex min-h-18 items-center justify-between gap-3 py-2">
        <Link href={a("/")} className="flex min-h-11 min-w-0 items-center">
          <Marca arriba={nombre} abajo={nivel.join(" ")} />
        </Link>
        <div className="flex items-center gap-3">
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex gap-1">
              {secciones.map((s) => (
                <li key={s.href}>
                  <Link
                    href={a(s.href)}
                    aria-current={activa(ruta, s) ? "page" : undefined}
                    className="flex min-h-11 items-center gap-2 rounded-full px-3 text-base font-semibold text-suave hover:bg-papel hover:text-tinta aria-[current=page]:bg-cuero aria-[current=page]:text-sobre-cuero lg:px-4"
                  >
                    <Icono d={s.icono} className="max-lg:hidden" />
                    {s.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <span aria-hidden="true" className="hidden h-7 w-px bg-linea md:block" />
          <Link href="/" className="boton flex-none text-sm">
            <Icono d={TODOS} />
            Cursos
          </Link>
        </div>
      </div>
      {/* El borde de abajo se va llenando con las clases hechas. */}
      <div className="h-1 bg-linea">
        <div className="h-full bg-cuero transition-[width]" style={{ width: `${(lista.length / curso.clases.length) * 100}%` }} />
        <span className="sr-only">
          {lista.length} de {curso.clases.length} clases hechas
        </span>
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
