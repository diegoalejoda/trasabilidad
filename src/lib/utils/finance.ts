/**
 * Cálculos financieros de libranza (Colombia).
 *
 * NOTA: La cuota se calcula con amortización francesa (cuota fija).
 * El valor mostrado en el folleto de la landing ($1.835.941 para
 * $20.000.000 a 12 meses) incluye cargos adicionales (seguros/aval);
 * la cuota puramente financiera con tasa 1.35% mensual es ≈ $1.816.508.
 */

function num(v: unknown): number {
  const n = typeof v === "string" ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Capacidad de endeudamiento = ingresos * %tope - descuentos actuales.
 * El tope legal de descuento por libranza es 50% (Ley 1527 de 2012).
 */
export function calcularCapacidad(
  ingresos: number,
  descuentos: number,
  pctMax = 0.5,
): number {
  const capacidad = num(ingresos) * num(pctMax) - num(descuentos);
  return Math.max(0, Math.round(capacidad));
}

/**
 * Cuota mensual (amortización francesa):
 *   cuota = P * i / (1 - (1 + i)^-n)
 * Con i = 0 (sin interés) => P / n.
 */
export function calcularCuota(
  monto: number,
  tasaMensual: number,
  plazoMeses: number,
): number {
  const P = num(monto);
  const i = num(tasaMensual);
  const n = Math.round(num(plazoMeses));
  if (P <= 0 || n <= 0) return 0;
  if (i <= 0) return Math.round(P / n);
  const factor = Math.pow(1 + i, -n);
  return Math.round((P * i) / (1 - factor));
}

/** Remanente estimado = monto aprobado - compra de cartera - costos. */
export function calcularRemanente(
  montoAprobado: number,
  valorCartera = 0,
  costos = 0,
): number {
  const r = num(montoAprobado) - num(valorCartera) - num(costos);
  return Math.max(0, Math.round(r));
}

/** Total de intereses pagados sobre el plazo. */
export function calcularInteresesTotales(
  monto: number,
  tasaMensual: number,
  plazoMeses: number,
): number {
  const cuota = calcularCuota(monto, tasaMensual, plazoMeses);
  const n = Math.round(num(plazoMeses));
  return Math.max(0, Math.round(cuota * n - num(monto)));
}

/** ¿La cuota cabe dentro de la capacidad de endeudamiento? */
export function cuotaViable(cuota: number, capacidad: number): boolean {
  return num(cuota) > 0 && num(cuota) <= num(capacidad);
}
