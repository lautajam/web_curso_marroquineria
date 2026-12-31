import { describe, expect, it } from "vitest";
import { pausar, posicion, reloj, saltear, transcurrido } from "./cronometro";

const plan = [15, 20, 85];
const min = 60000;

describe("cronómetro", () => {
  it("cuenta por marcas de tiempo", () => {
    expect(transcurrido({ acumulado: min, desde: 1000 }, 1000 + 10 * min)).toBe(11 * min);
    expect(transcurrido({ acumulado: min, desde: null }, 999999)).toBe(min);
  });
  it("ubica el bloque", () => {
    expect(posicion(plan, 0)).toMatchObject({ bloque: 0, resta: 15 * min });
    expect(posicion(plan, 15 * min)).toMatchObject({ bloque: 1, resta: 20 * min });
    expect(posicion(plan, 500 * min)).toMatchObject({ bloque: 2, resta: 0, terminado: true });
  });
  it("pausa y saltea", () => {
    expect(pausar({ acumulado: 0, desde: 0 }, 5000)).toEqual({ acumulado: 5000, desde: null });
    expect(saltear({ acumulado: 0, desde: 0 }, plan, 5000)).toEqual({ acumulado: 15 * min, desde: 5000 });
  });
  it("formatea", () => {
    expect(reloj(90000)).toBe("01:30");
    expect(reloj(3600000)).toBe("1:00:00");
  });
});
