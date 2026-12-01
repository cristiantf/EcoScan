import { Router } from 'express';
import { ErrorApi, requiereSesion } from '../auth.js';

const SELECT = `SELECT p.*, u.nombre AS creador_nombre FROM puntos p LEFT JOIN usuarios u ON u.id = p.creado_por`;

const aJson = (p) => ({
  id: p.id,
  nombre: p.nombre,
  acepta: p.acepta,
  lat: p.lat,
  lng: p.lng,
  creadoPor: p.creado_por,
  creadorNombre: p.creador_nombre ?? null,
});

export function rutasPuntos(db, secreto) {
  const r = Router();
  const sesion = requiereSesion(secreto);

  // Los puntos son compartidos: todos los usuarios ven todos.
  r.get('/', (_req, res) => {
    res.json({ puntos: db.prepare(`${SELECT} ORDER BY p.id`).all().map(aJson) });
  });

  r.post('/', sesion, (req, res) => {
    const nombre = String(req.body?.nombre ?? '').trim();
    const acepta = String(req.body?.acepta ?? '').trim() || 'Reciclables';
    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    if (nombre.length < 3) throw new ErrorApi(400, 'El nombre del punto debe tener al menos 3 letras.');
    if (nombre.length > 80 || acepta.length > 120) throw new ErrorApi(400, 'El texto es demasiado largo.');
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      throw new ErrorApi(400, 'Coordenadas no válidas.');
    }
    const { lastInsertRowid } = db
      .prepare('INSERT INTO puntos (nombre, acepta, lat, lng, creado_por) VALUES (?, ?, ?, ?, ?)')
      .run(nombre, acepta, lat, lng, req.usuarioId);
    res.status(201).json({ punto: aJson(db.prepare(`${SELECT} WHERE p.id = ?`).get(lastInsertRowid)) });
  });

  // Solo quien creó el punto puede borrarlo (los puntos iniciales no tienen dueño).
  r.delete('/:id', sesion, (req, res) => {
    const punto = db.prepare('SELECT * FROM puntos WHERE id = ?').get(Number(req.params.id));
    if (!punto) throw new ErrorApi(404, 'El punto no existe.');
    if (punto.creado_por !== req.usuarioId) throw new ErrorApi(403, 'Solo quien creó el punto puede borrarlo.');
    db.prepare('DELETE FROM puntos WHERE id = ?').run(punto.id);
    res.status(204).end();
  });

  return r;
}
