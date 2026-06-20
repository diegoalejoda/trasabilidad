import { describe, it, expect } from "vitest";
import {
  calcularCapacidad,
  calcularCuota,
  calcularRemanente,
  calcularInteresesTotales,
  cuotaViable,
} from "@/lib/utils/finance";

describe("calcularCapacidad", () => {
  it("aplica el tope del 50% y resta descuentos", () => {
    expect(calcularCapacidad(3_800_000, 950_000, 0.5)).toBe(950_000);
  });
  it("nunca devuelve negativo", () => {
    expect(calcularCapacidad(2_800_000, 2_400_000, 0.5)).toBe(0);
  });
  it("usa 50% por defecto", () => {
    expect(calcularCapacidad(4_000_000, 0)).toBe(2_000_000);
  });
});

describe("calcularCuota (amortización francesa)", () => {
  it("calcula la cuota de $20.000.000 a 12 meses al 1.35% mensual", () => {
    const cuota = calcularCuota(20_000_000, 0.0135, 12);
    // Valor financiero correcto ~ $1.816.538 (el folleto incluye cargos extra).
    expect(cuota).toBeGreaterThanOrEqual(1_815_000);
    expect(cuota).toBeLessThanOrEqual(1_818_000);
  });
  it("con tasa 0 reparte el capital en n cuotas", () => {
    expect(calcularCuota(12_000_000, 0, 12)).toBe(1_000_000);
  });
  it("devuelve 0 con datos inválidos", () => {
    expect(calcularCuota(0, 0.02, 12)).toBe(0);
    expect(calcularCuota(1_000_000, 0.02, 0)).toBe(0);
  });
});

describe("calcularRemanente", () => {
  it("resta compra de cartera y costos", () => {
    expect(calcularRemanente(20_000_000, 5_000_000, 0)).toBe(15_000_000);
  });
  it("no baja de cero", () => {
    expect(calcularRemanente(5_000_000, 6_000_000, 0)).toBe(0);
  });
});

describe("calcularInteresesTotales / cuotaViable", () => {
  it("los intereses son positivos con tasa > 0", () => {
    expect(calcularInteresesTotales(20_000_000, 0.0135, 12)).toBeGreaterThan(0);
  });
  it("la cuota es viable si cabe en la capacidad", () => {
    expect(cuotaViable(950_000, 1_000_000)).toBe(true);
    expect(cuotaViable(1_200_000, 1_000_000)).toBe(false);
  });
});
