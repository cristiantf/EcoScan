// Web: SecureStore no existe en el navegador, se usa localStorage.
const CLAVE = 'ecoscan.token';
const disponible = () => typeof localStorage !== 'undefined';

export const leerToken = async () => (disponible() ? localStorage.getItem(CLAVE) : null);
export const guardarToken = async (token: string) => {
  if (disponible()) localStorage.setItem(CLAVE, token);
};
export const borrarToken = async () => {
  if (disponible()) localStorage.removeItem(CLAVE);
};
