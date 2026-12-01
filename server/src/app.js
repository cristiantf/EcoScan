import express from 'express';
import cors from 'cors';
import { ErrorApi, requiereSesion } from './auth.js';
import { rutasAuth } from './rutas/auth.js';
import { rutasRegistros } from './rutas/registros.js';
import { rutasPuntos } from './rutas/puntos.js';

/** Crea la aplicación Express. Recibe la base de datos y el secreto JWT para poder probarla. */
export function crearApp({ db, secreto }) {
  const app = express();
  app.use(cors()); // la versión web de la app corre en otro puerto
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/salud', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', rutasAuth(db, secreto));
  app.use('/api/registros', requiereSesion(secreto), rutasRegistros(db));

  app.use('/api/puntos', rutasPuntos(db, secreto)); // ver: libre; crear y borrar: con sesión

  app.use((_req, _res, next) => next(new ErrorApi(404, 'Ruta no encontrada.')));

  // Manejo de errores: responde siempre { error: "mensaje" }.
  app.use((err, _req, res, _next) => {
    if (err instanceof ErrorApi) return res.status(err.estado).json({ error: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON no válido.' });
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  });

  return app;
}
