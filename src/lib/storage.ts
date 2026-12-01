// Historial de reciclaje: el servidor es la fuente de verdad y AsyncStorage
// guarda una copia local para mostrarla si no hay conexión.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, ErrorApi } from './api';

export type Registro = {
  id: string;
  tipoId: string;
  fotoUri: string;
  fecha: string;
  puntos: number;
  iaTipoId?: string | null;
  iaConfianza?: number | null;
};

const CLAVE = 'ecoscan:historial';

async function leerCache(): Promise<Registro[]> {
  try {
    const json = await AsyncStorage.getItem(CLAVE);
    return json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
}

/** Devuelve el historial del servidor; si no hay conexión, la última copia guardada. */
export async function leerHistorial(): Promise<{ lista: Registro[]; sinConexion: boolean }> {
  try {
    const { registros } = await api<{ registros: Registro[] }>('/registros');
    await AsyncStorage.setItem(CLAVE, JSON.stringify(registros));
    return { lista: registros, sinConexion: false };
  } catch (e) {
    // estado 0 = no hubo conexión; otros errores (p. ej. 401) se propagan.
    if (!(e instanceof ErrorApi) || e.estado !== 0) throw e;
    return { lista: await leerCache(), sinConexion: true };
  }
}

/** Crea un registro nuevo con la fecha actual. El servidor calcula los eco-puntos. */
export async function registrarResiduo(datos: {
  tipoId: string;
  fotoUri: string;
  iaTipoId?: string | null;
  iaConfianza?: number | null;
}) {
  const { registro } = await api<{ registro: Registro }>('/registros', {
    metodo: 'POST',
    cuerpo: { ...datos, fecha: new Date().toISOString() },
  });
  return registro;
}

export async function borrarHistorial() {
  await api('/registros', { metodo: 'DELETE' });
  await AsyncStorage.removeItem(CLAVE);
}
