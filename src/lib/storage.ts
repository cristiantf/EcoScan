import AsyncStorage from '@react-native-async-storage/async-storage';

export type Registro = { id: string; tipoId: string; fotoUri: string; fecha: string; puntos: number };

const CLAVE = 'ecoscan:historial';

export async function leerHistorial(): Promise<Registro[]> {
  try {
    const json = await AsyncStorage.getItem(CLAVE);
    return json ? JSON.parse(json) : [];
  } catch {
    // Si el JSON guardado está dañado, empezamos con una lista vacía.
    return [];
  }
}

export async function guardarRegistro(registro: Registro) {
  const lista = await leerHistorial();
  await AsyncStorage.setItem(CLAVE, JSON.stringify([registro, ...lista]));
}

export async function borrarHistorial() {
  await AsyncStorage.removeItem(CLAVE);
}

/** Crea un registro nuevo con id y fecha actuales y lo guarda. */
export async function registrarResiduo(tipoId: string, fotoUri: string, puntos: number) {
  const ahora = new Date();
  await guardarRegistro({ id: ahora.getTime().toString(), tipoId, fotoUri, fecha: ahora.toISOString(), puntos });
}
