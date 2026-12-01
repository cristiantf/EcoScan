// Estado global de la sesión (usuario conectado) con React Context.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, alRecibir401, usarToken } from './api';
import { borrarToken, guardarToken, leerToken } from './token';

export type Usuario = { id: number; nombre: string; email: string; creadoEn: string };
type RespuestaAuth = { token: string; usuario: Usuario };

type Sesion = {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (email: string, password: string) => Promise<void>;
  registrarse: (nombre: string, email: string, password: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
};

const ContextoSesion = createContext<Sesion | null>(null);

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  const cerrarSesion = useCallback(async () => {
    usarToken(null);
    setUsuario(null);
    await borrarToken();
    await AsyncStorage.removeItem('ecoscan:historial'); // caché del usuario anterior
  }, []);

  // Al abrir la app: si hay un token guardado, se valida con el servidor.
  useEffect(() => {
    alRecibir401(() => void cerrarSesion());
    (async () => {
      try {
        const token = await leerToken();
        if (token) {
          usarToken(token);
          const { usuario } = await api<{ usuario: Usuario }>('/auth/yo');
          setUsuario(usuario);
        }
      } catch {
        // Token inválido (401 ya cierra la sesión) o servidor apagado: se muestra el login.
        usarToken(null);
      } finally {
        setCargando(false);
      }
    })();
    return () => alRecibir401(null);
  }, [cerrarSesion]);

  const entrar = useCallback(async ({ token, usuario }: RespuestaAuth) => {
    usarToken(token);
    await guardarToken(token);
    setUsuario(usuario);
  }, []);

  const valor = useMemo<Sesion>(
    () => ({
      usuario,
      cargando,
      cerrarSesion,
      iniciarSesion: async (email, password) =>
        entrar(await api<RespuestaAuth>('/auth/login', { metodo: 'POST', cuerpo: { email, password } })),
      registrarse: async (nombre, email, password) =>
        entrar(await api<RespuestaAuth>('/auth/registro', { metodo: 'POST', cuerpo: { nombre, email, password } })),
    }),
    [usuario, cargando, cerrarSesion, entrar]
  );

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export function useSesion() {
  const sesion = useContext(ContextoSesion);
  if (!sesion) throw new Error('useSesion debe usarse dentro de <ProveedorSesion>');
  return sesion;
}
