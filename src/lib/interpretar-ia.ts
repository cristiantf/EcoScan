// Convierte la salida del modelo (una probabilidad por clase de ImageNet)
// en una sugerencia de tipo de residuo. Es lógica pura: se puede probar sin el celular.

export type Sugerencia = {
  tipoId: string;
  /** Suma de las probabilidades de las clases de ese tipo (0 a 1). */
  confianza: number;
  /** La clase de ImageNet que más aportó, p. ej. "water bottle". */
  etiqueta: string;
};

export type TablaEtiquetas = Record<number, { tipoId: string; etiqueta: string }>;

/** Por debajo de este valor la IA no sugiere nada y el usuario elige solo. */
export const UMBRAL_CONFIANZA = 0.15;

export function interpretarSalida(
  probabilidades: ArrayLike<number>,
  tabla: TablaEtiquetas,
  umbral = UMBRAL_CONFIANZA
): Sugerencia | null {
  const suma: Record<string, number> = {};
  const mejor: Record<string, { p: number; etiqueta: string }> = {};

  for (const [indice, { tipoId, etiqueta }] of Object.entries(tabla)) {
    const p = probabilidades[Number(indice)] ?? 0;
    suma[tipoId] = (suma[tipoId] ?? 0) + p;
    if (!mejor[tipoId] || p > mejor[tipoId].p) mejor[tipoId] = { p, etiqueta };
  }

  let ganador: string | null = null;
  for (const tipoId of Object.keys(suma)) {
    if (ganador === null || suma[tipoId] > suma[ganador]) ganador = tipoId;
  }
  if (ganador === null || suma[ganador] < umbral) return null;

  return { tipoId: ganador, confianza: Math.min(1, suma[ganador]), etiqueta: mejor[ganador].etiqueta };
}

/** Decodifica base64 a bytes sin depender de atob/Buffer. */
export function base64ABytes(b64: string): Uint8Array {
  const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const limpio = b64.replace(/[^A-Za-z0-9+/]/g, '');
  const bytes = new Uint8Array(Math.floor((limpio.length * 3) / 4));
  let j = 0;
  for (let i = 0; i < limpio.length; i += 4) {
    const n =
      (ALFABETO.indexOf(limpio[i]) << 18) |
      (ALFABETO.indexOf(limpio[i + 1]) << 12) |
      ((ALFABETO.indexOf(limpio[i + 2]) & 63) << 6) |
      (ALFABETO.indexOf(limpio[i + 3]) & 63);
    bytes[j++] = (n >> 16) & 255;
    if (i + 2 < limpio.length) bytes[j++] = (n >> 8) & 255;
    if (i + 3 < limpio.length) bytes[j++] = n & 255;
  }
  return bytes;
}
