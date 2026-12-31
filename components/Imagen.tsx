"use client";

/** Muestra una foto guardada como Blob y libera la URL al desmontar. */
export function Imagen({ blob, alt, className }: { blob: Blob; alt: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- foto local del alumno
    <img
      alt={alt}
      className={className}
      ref={(el) => {
        if (!el) return;
        const url = URL.createObjectURL(blob);
        el.src = url;
        return () => URL.revokeObjectURL(url);
      }}
    />
  );
}
