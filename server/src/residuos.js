// Eco-puntos por tipo de residuo. Debe coincidir con src/data/residuos.ts de la app.
// El servidor calcula los puntos por su cuenta para que nadie pueda enviar puntos falsos.
export const PUNTOS_POR_TIPO = {
  plastico: 10,
  papel: 8,
  vidrio: 12,
  metal: 10,
  organico: 5,
  electronico: 20,
  pilas: 15,
};
