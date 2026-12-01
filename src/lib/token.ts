// Android/iOS: el token de sesión se guarda cifrado con SecureStore (no en AsyncStorage).
import * as SecureStore from 'expo-secure-store';

const CLAVE = 'ecoscan.token';

export const leerToken = () => SecureStore.getItemAsync(CLAVE);
export const guardarToken = (token: string) => SecureStore.setItemAsync(CLAVE, token);
export const borrarToken = () => SecureStore.deleteItemAsync(CLAVE);
