// Puntos de reciclaje: ahora viven en el servidor (compartidos entre usuarios).
// Los 3 puntos de ejemplo de Esmeraldas se cargan como iniciales en server/src/db.js.
import { api } from '@/lib/api';

export type Punto = {
  id: number;
  nombre: string;
  acepta: string;
  lat: number;
  lng: number;
  /** id del usuario que lo creó; null en los puntos iniciales. */
  creadoPor: number | null;
  creadorNombre: string | null;
};

export async function listarPuntos() {
  const { puntos } = await api<{ puntos: Punto[] }>('/puntos');
  return puntos;
}

export async function crearPunto(datos: { nombre: string; acepta: string; lat: number; lng: number }) {
  const { punto } = await api<{ punto: Punto }>('/puntos', { metodo: 'POST', cuerpo: datos });
  return punto;
}

export async function borrarPunto(id: number) {
  await api(`/puntos/${id}`, { metodo: 'DELETE' });
}

/** Distancia en km entre dos coordenadas (fórmula de Haversine). */
export function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
