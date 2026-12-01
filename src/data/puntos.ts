// Puntos de reciclaje. Las coordenadas son de EJEMPLO (ciudad de Esmeraldas).
// Reemplázalas por puntos reales de tu ciudad verificados en campo.

export type Punto = { id: string; nombre: string; acepta: string; lat: number; lng: number };

export const PUNTOS: Punto[] = [
  { id: '1', nombre: 'Punto Verde Malecón', acepta: 'Plástico, vidrio, metal', lat: 0.965, lng: -79.653 },
  { id: '2', nombre: 'Centro de acopio Municipal', acepta: 'Papel, cartón, plástico', lat: 0.959, lng: -79.656 },
  { id: '3', nombre: 'Ecopunto Instituto', acepta: 'Todos los reciclables', lat: 0.972, lng: -79.649 },
];

/** Distancia en km entre dos coordenadas (fórmula de Haversine). */
export function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
