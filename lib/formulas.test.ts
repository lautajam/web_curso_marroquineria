import { describe, expect, it } from "vitest";
import cuero1 from "@/content/cuero1.json";
import cuero2 from "@/content/cuero2.json";
import cuero3 from "@/content/cuero3.json";
import { cursoSchema } from "./esquema";
import { cinturon, costo, fuelle, hilo, leerNumero, medida, precio, puntadas, superficie, tachas, trenza } from "./formulas";

describe("hilo", () => {
  it("200 mm de costura son 1200 mm", () => {
    expect(hilo(200)).toMatchObject({ largo: 1200, dosTramos: false });
  });
  it("348 mm son 1940 mm y sugiere dos tramos", () => {
    expect(hilo(348)).toMatchObject({ largo: 1940, dosTramos: true });
  });
});

describe("medida", () => {
  it("usa cm solo cuando pasa de 1000 mm", () => {
    expect(medida(1000)).toBe("1.000 mm");
    expect(medida(1200)).toBe("120 cm");
    expect(medida(322.8)).toBe("322,8 mm");
    expect(hilo(200).cuenta).toBe("200 mm × 5 + 200 mm = 120 cm");
  });
});

describe("puntadas", () => {
  it("92 mm son 23", () => {
    expect(puntadas(92)).toMatchObject({ exacto: true, cantidad: 23 });
  });
  it("90 mm no es exacto: propone 88 y 92", () => {
    expect(puntadas(90)).toMatchObject({
      exacto: false,
      opciones: [
        { costura: 88, puntadas: 22 },
        { costura: 92, puntadas: 23 },
      ],
    });
  });
});

describe("cinturón", () => {
  it("M = 900", () => {
    expect(cinturon(900)).toMatchObject({ largo: 1110, agujeros: [850, 875, 900, 925, 950] });
  });
});

describe("leerNumero", () => {
  it("acepta coma y punto", () => {
    expect(leerNumero("92,5", 1, 1000)).toEqual({ ok: true, valor: 92.5 });
    expect(leerNumero("92.5", 1, 1000)).toEqual({ ok: true, valor: 92.5 });
  });
  it.each(["", "  ", "-5", "0", "abc", "1e9", "999999"])("rechaza %j", (t) => {
    expect(leerNumero(t, 1, 1000).ok).toBe(false);
  });
});

describe("cursos 2 y 3", () => {
  it("tachas", () => {
    expect(tachas(300, 25)).toMatchObject({ espacios: 12, cantidad: 13, real: 25 });
    const r = tachas(310, 25);
    expect(r).toMatchObject({ espacios: 12, cantidad: 13 });
    expect(r.real).toBeCloseTo(25.83, 2);
  });
  it("fuelle", () => {
    const r = fuelle(100, 120, 20);
    expect(r.largo).toBeCloseTo(302.8, 1);
    expect(r.cortar).toBeCloseTo(322.8, 1);
  });
  it("trenza", () => expect(trenza(150, 1.4, 2).tiento).toBeCloseTo(410));
  it("superficie", () => expect(superficie(60, 25)).toMatchObject({ total: 75, m2: 0.75 }));
  it("costo y precio", () => {
    expect(costo(8, 2, 2, 5, 2).total).toBe(22);
    expect(precio(22, 50).valor).toBe(44);
    expect(leerNumero("100", 0, 99.99, "%").ok).toBe(false);
  });
});

describe("contenido", () => {
  it.each([cuero1, cuero2, cuero3])("$titulo cumple el esquema", (json) => {
    expect(() => cursoSchema.parse(json)).not.toThrow();
  });
});

import * as U from "./formulas";

describe("unidades de largo", () => {
  it("escribe la cuenta en la unidad elegida", () => {
    expect(U.hilo(500, "m").cuenta).toBe("0,5 m × 5 + 0,2 m = 2,7 m");
    expect(U.puntadas(92, "cm").cuenta).toBe("9,2 cm ÷ 0,4 cm = 23");
    expect(U.cinturon(900, "cm").cuenta).toBe("90 cm + 21 cm = 111 cm");
  });
  it("no pierde los milímetros al escribirlos en metros", () => {
    expect(U.en(92, "m")).toBe("0,092 m");
  });
});
