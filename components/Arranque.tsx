"use client";

import { useEffect } from "react";
import { useErrorGuardado, useProgreso } from "@/lib/progreso";

/** Tema, service worker y aviso si no se puede guardar. */
export function Arranque() {
  const tema = useProgreso()?.tema;
  const error = useErrorGuardado();

  useEffect(() => {
    if (!tema) return;
    if (tema === "sistema") delete document.documentElement.dataset.tema;
    else document.documentElement.dataset.tema = tema;
  }, [tema]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // Después de la carga, para que guardar archivos no compita con mostrar la página.
    const registrar = () => void navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (document.readyState === "complete") registrar();
    else window.addEventListener("load", registrar, { once: true });
  }, []);

  if (!error) return null;
  return (
    <p role="alert" className="panel contenedor mt-2 font-bold">
      No se pudo guardar tu avance en este navegador. Liberá espacio o salí del modo privado, y exportá una copia desde
      Ajustes.
    </p>
  );
}
