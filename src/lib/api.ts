// Cliente HTTP para la API de EcoScan (carpeta server/).
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const PUERTO = 3000;

/**
 * Dirección del servidor:
 * 1. EXPO_PUBLIC_API_URL si está definida (obligatoria en el APK, p. ej. http://192.168.1.20:3000).
 * 2. En desarrollo con Expo Go: la misma IP de la PC que sirve la app (hostUri), puerto 3000.
 * 3. Si no, localhost (navegador en la misma PC).
 */
function urlBase() {
  const env = process.env.EXPO_PUBLIC_API_URL;
  if (env) return env.replace(/\/+$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host && Platform.OS !== 'web') return `http://${host}:${PUERTO}`;
  return `http://localhost:${PUERTO}`;
}

export const API_URL = urlBase();

export class ErrorApi extends Error {
  constructor(public estado: number, mensaje: string) {
    super(mensaje);
  }
}

let tokenActual: string | null = null;
let alExpirarSesion: (() => void) | null = null;

export function usarToken(token: string | null) {
  tokenActual = token;
}

/** La sesión registra aquí qué hacer si el servidor responde 401 (token vencido). */
export function alRecibir401(fn: (() => void) | null) {
  alExpirarSesion = fn;
}

export async function api<T>(ruta: string, opciones: { metodo?: string; cuerpo?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${ruta}`, {
      method: opciones.metodo ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(tokenActual ? { Authorization: `Bearer ${tokenActual}` } : {}),
      },
      body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo),
    });
  } catch {
    throw new ErrorApi(0, `No se pudo conectar con el servidor (${API_URL}). ¿Está encendido y en la misma red Wi-Fi?`);
  }
  if (res.status === 204) return undefined as T;
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && tokenActual) alExpirarSesion?.();
    throw new ErrorApi(res.status, datos.error ?? `Error ${res.status}`);
  }
  return datos as T;
}
