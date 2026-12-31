"use client";

import { useState } from "react";
import type { Video } from "@/lib/curso";

export function VideoYoutube({ video }: { video: Video }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <figure className="max-w-xl">
      <div className="aspect-video overflow-hidden rounded-lg bg-cuero-claro">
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
            <span className="absolute inset-0 m-auto flex h-16 w-24 items-center justify-center rounded-xl bg-black/75">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="#fff" aria-hidden="true">
                <path d="M7 4v16l13-8z" />
              </svg>
            </span>
            <span className="sr-only">Ver el video: {video.titulo}</span>
          </button>
        )}
      </div>
      <figcaption className="mt-2">
        <span className="block font-bold">{video.titulo}</span>
        <span className="block">
          {video.canal}
          {video.duracion && ` · ${video.duracion}`}
        </span>
        {video.nota && <span className="block">{video.nota}</span>}
        <a className="enlace inline-flex min-h-11 items-center" href={video.url} target="_blank" rel="noreferrer">
          Abrir en YouTube
        </a>
      </figcaption>
    </figure>
  );
}
