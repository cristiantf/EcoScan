// Web: TensorFlow Lite no está disponible en el navegador; la app funciona sin sugerencias.
import type { Sugerencia } from './interpretar-ia';

export type { Sugerencia };

export async function iaDisponible() {
  return false;
}

export async function clasificarFoto(_uri: string): Promise<Sugerencia | null> {
  return null;
}
