"use client";

import { useState } from "react";
import type { Video } from "@/lib/curso";

/**
 * `compacto`: letra chica y textos recortados.
 * `fila`: miniatura al costado y texto al lado; "chica" cuando van cuatro apiladas.
 */
export function VideoYoutube({ video, compacto = false, fila }: { video: Video; compacto?: boolean; fila?: "chica" | "grande" }) {
  const [abierto, setAbierto] = useState(false);
  const corto = compacto || !!fila;
  return (
    <figure className={fila ? "flex items-center gap-3 text-sm" : `max-w-xl ${compacto ? "text-sm" : ""}`}>
      <div className={`aspect-video overflow-hidden rounded-lg bg-cuero-claro ${fila === "chica" ? "w-32 flex-none" : fila ? "w-44 flex-none" : ""}`}>
        {abierto ? (
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`}
            title={video.titulo}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button type="button" className="relative block h-full w-full cursor-pointer" onClick={() => setAbierto(true)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- miniatura externa, sin optimizador en export estático */}
            <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" width={480} height={360} className="h-full w-full object-cover" />
            <span className={`absolute inset-0 m-auto flex items-center justify-center rounded-xl bg-black/75 ${corto ? "h-9 w-12" : "h-16 w-24"}`}>
              <svg viewBox="0 0 24 24" width="32" height="32" fill="#fff" aria-hidden="true">
                <path d="M7 4v16l13-8z" />
              </svg>
            </span>
            <span className="sr-only">Ver el video: {video.titulo}</span>
          </button>
        )}
      </div>
      <figcaption className={fila ? "min-w-0 flex-1 leading-tight" : "mt-2"}>
        <span className={`font-bold ${fila ? "line-clamp-2 leading-snug" : compacto ? "line-clamp-3" : "block"}`} title={video.titulo}>
          {video.titulo}
        </span>
        <span className={fila ? "block truncate text-suave" : "block"}>
          {video.canal}
          {video.duracion && ` · ${video.duracion}`}
          {fila === "chica" && (
            <>
              {" · "}
              <a className="enlace" href={video.url} target="_blank" rel="noreferrer">
                Abrir en YouTube
              </a>
            </>
          )}
        </span>
        {video.nota && fila !== "chica" && (
          <span className={`text-sm text-suave ${fila ? "line-clamp-1" : compacto ? "line-clamp-2" : "block"}`} title={video.nota}>
            {video.nota}
          </span>
        )}
        {fila !== "chica" && (
          <a className={`enlace inline-flex items-center ${fila ? "min-h-6" : "min-h-11"}`} href={video.url} target="_blank" rel="noreferrer">
            Abrir en YouTube
          </a>
        )}
      </figcaption>
    </figure>
  );
}
