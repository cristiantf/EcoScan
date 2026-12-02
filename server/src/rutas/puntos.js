import { Router } from 'express';
import { ErrorApi, requiereSesion } from '../auth.js';

const SELECT = `SELECT p.*, u.nombre AS creador_nombre FROM puntos p LEFT JOIN usuarios u ON u.id = p.creado_por`;

const aJson = (p) => ({
  id: Number(p.id),
  nombre: p.nombre,
  acepta: p.acepta,
  lat: Number(p.lat),
  lng: Number(p.lng),
  creadoPor: p.creado_por === null ? null : Number(p.creado_por),
  creadorNombre: p.creador_nombre ?? null,
});

export function rutasPuntos(db, secreto) {
  const r = Router();
  const sesion = requiereSesion(secreto);

  // Los puntos son compartidos: todos los usuarios ven todos.
  r.get('/', async (_req, res) => {
    res.json({ puntos: (await db.todos(`${SELECT} ORDER BY p.id`)).map(aJson) });
  });

  r.post('/', sesion, async (req, res) => {
    const nombre = String(req.body?.nombre ?? '').trim();
    const acepta = String(req.body?.acepta ?? '').trim() || 'Reciclables';
    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    if (nombre.length < 3) throw new ErrorApi(400, 'El nombre del punto debe tener al menos 3 letras.');
    if (nombre.length > 80 || acepta.length > 120) throw new ErrorApi(400, 'El texto es demasiado largo.');
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      throw new ErrorApi(400, 'Coordenadas no válidas.');
    }
    const { lastInsertRowid } = await db.ejecutar(
      'INSERT INTO puntos (nombre, acepta, lat, lng, creado_por) VALUES (?, ?, ?, ?, ?)',
      nombre, acepta, lat, lng, req.usuarioId
    );
    res.status(201).json({ punto: aJson(await db.uno(`${SELECT} WHERE p.id = ?`, lastInsertRowid)) });
  });

  // Solo quien creó el punto puede borrarlo (los puntos iniciales no tienen dueño).
  r.delete('/:id', sesion, async (req, res) => {
    const punto = await db.uno('SELECT * FROM puntos WHERE id = ?', Number(req.params.id) || 0);
    if (!punto) throw new ErrorApi(404, 'El punto no existe.');
    if (punto.creado_por === null || Number(punto.creado_por) !== req.usuarioId) {
      throw new ErrorApi(403, 'Solo quien creó el punto puede borrarlo.');
    }
    await db.ejecutar('DELETE FROM puntos WHERE id = ?', Number(punto.id));
    res.status(204).end();
  });

  return r;
}
