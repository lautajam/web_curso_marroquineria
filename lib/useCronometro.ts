"use client";

import { useEffect, useRef, useState } from "react";
import { pausar, posicion, saltear, transcurrido, type Crono } from "./cronometro";
import { useAcciones } from "./progreso";

let audio: AudioContext | null = null;

function prepararAudio() {
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {}
}

/** Dos notas suaves al cambiar de bloque. */
function sonar() {
  if (!audio) return;
  [660, 880].forEach((frecuencia, i) => {
    const t = audio!.currentTime + i * 0.22;
    const nota = audio!.createOscillator();
    const volumen = audio!.createGain();
    nota.frequency.value = frecuencia;
    volumen.gain.setValueAtTime(0.0001, t);
    volumen.gain.exponentialRampToValueAtTime(0.15, t + 0.04);
    volumen.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    nota.connect(volumen).connect(audio!.destination);
    nota.start(t);
    nota.stop(t + 0.65);
  });
}

export function useCronometro(n: number, minutos: number[], crono: Crono, sonido: boolean) {
  const { actualizarClase } = useAcciones();
  const [ahora, setAhora] = useState(() => Date.now());
  const corriendo = crono.desde !== null;

  useEffect(() => {
    if (!corriendo) return;
    const tic = () => setAhora(Date.now());
    const id = setInterval(tic, 500);
    document.addEventListener("visibilitychange", tic);
    // Tras recargar, el navegador pide un gesto antes de poder sonar.
    window.addEventListener("pointerdown", prepararAudio);
    window.addEventListener("keydown", prepararAudio);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tic);
      window.removeEventListener("pointerdown", prepararAudio);
      window.removeEventListener("keydown", prepararAudio);
    };
  }, [corriendo]);

  const ms = transcurrido(crono, ahora);
  const pos = posicion(minutos, ms);
  const marca = pos.terminado ? minutos.length : pos.bloque;
  const anterior = useRef<number | null>(null);

  useEffect(() => {
    if (corriendo && sonido && anterior.current !== null && marca > anterior.current) sonar();
    anterior.current = corriendo ? marca : null;
  }, [marca, corriendo, sonido]);

  const cambiar = (f: (c: Crono, t: number) => Crono) => {
    const t = Date.now();
    setAhora(t);
    actualizarClase(n, (c) => {
      c.crono = f(c.crono, t);
    });
  };

  return {
    ...pos,
    ms,
    corriendo,
    alternar: () => {
      prepararAudio();
      cambiar((c, t) => (c.desde === null ? { ...c, desde: t } : pausar(c, t)));
    },
    saltear: () => cambiar((c, t) => saltear(c, minutos, t)),
    reiniciar: () => cambiar(() => ({ acumulado: 0, desde: null })),
  };
}

export type Cronometro = ReturnType<typeof useCronometro>;
