// En la web, Alert.alert con botones no hace nada: se usa confirm() del navegador.
export async function confirmar(titulo: string, mensaje: string, _textoAceptar?: string): Promise<boolean> {
  return window.confirm(`${titulo}\n\n${mensaje}`);
}
