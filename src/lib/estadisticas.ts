// Mejoras propias (retos 3 y 4): estadísticas por tipo y meta semanal.
import type { Registro } from './storage';

export const META_SEMANAL = 100;

export const nivel = (p: number) =>
  p >= 200 ? '🌳 Guardián del planeta' : p >= 80 ? '🌿 Reciclador activo' : '🌱 Semilla verde';

/** Lunes 00:00 de la semana actual (hora local). */
export function inicioDeSemana(hoy = new Date()) {
  const d = new Date(hoy);
  const dia = (d.getDay() + 6) % 7; // 0 = lunes ... 6 = domingo
  d.setDate(d.getDate() - dia);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function puntosSemana(lista: Registro[], hoy = new Date()) {
  const desde = inicioDeSemana(hoy).getTime();
  return lista
    .filter((r) => new Date(r.fecha).getTime() >= desde)
    .reduce((suma, r) => suma + r.puntos, 0);
}

/** Cuántas veces la IA sugirió un tipo y cuántas coincidió con lo que eligió el usuario. */
export function precisionIa(lista: Registro[]) {
  const sugeridas = lista.filter((r) => r.iaTipoId);
  return { sugeridas: sugeridas.length, aciertos: sugeridas.filter((r) => r.iaTipoId === r.tipoId).length };
}

/** Cantidad de residuos registrados por cada tipo: { plastico: 3, vidrio: 1, ... } */
export function conteoPorTipo(lista: Registro[]) {
  return lista.reduce<Record<string, number>>((acc, r) => {
    acc[r.tipoId] = (acc[r.tipoId] ?? 0) + 1;
    return acc;
  }, {});
}
