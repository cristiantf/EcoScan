import jwt from 'jsonwebtoken';

export class ErrorApi extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

export function firmarToken(usuario, secreto) {
  return jwt.sign({ sub: String(usuario.id), nombre: usuario.nombre }, secreto, { expiresIn: '30d' });
}

/** Middleware: exige "Authorization: Bearer <token>" y deja el id del usuario en req.usuarioId. */
export function requiereSesion(secreto) {
  return (req, _res, next) => {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new ErrorApi(401, 'Inicia sesión para continuar.');
    try {
      const datos = jwt.verify(token, secreto);
      req.usuarioId = Number(datos.sub);
      next();
    } catch {
      throw new ErrorApi(401, 'Tu sesión expiró. Vuelve a iniciar sesión.');
    }
  };
}
