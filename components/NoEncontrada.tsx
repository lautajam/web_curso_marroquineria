"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Direcciones de cuando había un solo curso: ahora viven dentro de /cuero1. */
const VIEJAS = /^\/(curso|clase|proyecto|proyectos|herramientas|mas|kit|cuestionarios|portfolio|recursos|seguridad)(\/|$)/;

export function NoEncontrada() {
  useEffect(() => {
    const { pathname, search } = window.location;
    if (VIEJAS.test(pathname)) window.location.replace(`/cuero1${pathname}${search}`);
  }, []);
  return (
    <main id="contenido" className="contenedor pt-6">
      <h1>Esa página no existe</h1>
      <Link className="boton boton-lleno mt-4" href="/">
        Ir al inicio
      </Link>
    </main>
  );
}
