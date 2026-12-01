import { Router } from 'express';
import { ErrorApi } from '../auth.js';
import { PUNTOS_POR_TIPO } from '../residuos.js';

const aJson = (r) => ({
  id: String(r.id),
  tipoId: r.tipo_id,
  puntos: r.puntos,
  fotoUri: r.foto_uri ?? '',
  fecha: r.fecha,
  iaTipoId: r.ia_tipo_id,
  iaConfianza: r.ia_confianza,
});

export function rutasRegistros(db) {
  const r = Router();

  r.get('/', (req, res) => {
    const filas = db
      .prepare('SELECT * FROM registros WHERE usuario_id = ? ORDER BY fecha DESC, id DESC')
      .all(req.usuarioId);
    res.json({ registros: filas.map(aJson) });
  });

  r.post('/', (req, res) => {
    const { tipoId, fotoUri, fecha, iaTipoId, iaConfianza } = req.body ?? {};
    const puntos = PUNTOS_POR_TIPO[tipoId];
    if (puntos === undefined) throw new ErrorApi(400, 'Tipo de residuo desconocido.');
    const fechaValida = fecha && !Number.isNaN(Date.parse(fecha)) ? new Date(fecha).toISOString() : new Date().toISOString();
    const confianza = typeof iaConfianza === 'number' ? iaConfianza : null;
    const { lastInsertRowid } = db
      .prepare(`INSERT INTO registros (usuario_id, tipo_id, puntos, foto_uri, ia_tipo_id, ia_confianza, fecha)
                VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(req.usuarioId, tipoId, puntos, typeof fotoUri === 'string' ? fotoUri : null,
        PUNTOS_POR_TIPO[iaTipoId] !== undefined ? iaTipoId : null, confianza, fechaValida);
    res.status(201).json({ registro: aJson(db.prepare('SELECT * FROM registros WHERE id = ?').get(lastInsertRowid)) });
  });

  r.delete('/', (req, res) => {
    db.prepare('DELETE FROM registros WHERE usuario_id = ?').run(req.usuarioId);
    res.status(204).end();
  });

  return r;
}
