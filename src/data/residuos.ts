// Tipos de residuo, contenedor y consejo de reciclaje.
// Los colores/contenedores siguen la referencia de la NTE INEN 2841;
// ajusta `contenedor` según la ordenanza de tu cantón.

export type TipoResiduo = {
  id: string;
  nombre: string;
  emoji: string;
  color: string;
  contenedor: string;
  consejo: string;
  puntos: number;
  peligroso?: boolean;
};

export const RESIDUOS: TipoResiduo[] = [
  { id: 'plastico', nombre: 'Plástico', emoji: '🧴', color: '#F5B700', contenedor: 'Reciclables',
    consejo: 'Enjuaga la botella, aplástala y colócale la tapa.', puntos: 10 },
  { id: 'papel', nombre: 'Papel y cartón', emoji: '📦', color: '#1E88E5', contenedor: 'Reciclables',
    consejo: 'Debe estar limpio y seco. Desarma las cajas.', puntos: 8 },
  { id: 'vidrio', nombre: 'Vidrio', emoji: '🍾', color: '#43A047', contenedor: 'Reciclables',
    consejo: 'Retira las tapas. No mezcles espejos ni focos.', puntos: 12 },
  { id: 'metal', nombre: 'Metal', emoji: '🥫', color: '#78909C', contenedor: 'Reciclables',
    consejo: 'Enjuaga las latas y aplástalas para ahorrar espacio.', puntos: 10 },
  { id: 'organico', nombre: 'Orgánico', emoji: '🍌', color: '#8D6E63', contenedor: 'Orgánicos',
    consejo: 'Úsalo para compost: cáscaras, restos de fruta y hojas.', puntos: 5 },
  // Mejora propia (reto 2): residuos peligrosos
  { id: 'electronico', nombre: 'Electrónicos', emoji: '📱', color: '#6A1B9A', contenedor: 'Peligrosos (RAEE)',
    consejo: 'No lo botes a la basura común. Llévalo a un punto de acopio de RAEE o a campañas de reciclaje electrónico. Borra tus datos antes de entregarlo.',
    puntos: 20, peligroso: true },
  { id: 'pilas', nombre: 'Pilas y baterías', emoji: '🔋', color: '#C62828', contenedor: 'Peligrosos',
    consejo: 'Guárdalas en un frasco plástico cerrado y seco, cubre los polos con cinta y entrégalas en un punto de recolección de pilas. Nunca las quemes.',
    puntos: 15, peligroso: true },
];

export const buscarResiduo = (id: string) => RESIDUOS.find((r) => r.id === id);
