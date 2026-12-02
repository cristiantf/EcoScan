import { Router } from 'express';
import { ErrorApi } from '../auth.js';
import { PUNTOS_POR_TIPO } from '../residuos.js';

const aJson = (r) => ({
  id: String(r.id),
  tipoId: r.tipo_id,
  puntos: Number(r.puntos),
  fotoUri: r.foto_uri ?? '',
  fecha: r.fecha,
  iaTipoId: r.ia_tipo_id ?? null,
  iaConfianza: r.ia_confianza ?? null,
});

export function rutasRegistros(db) {
  const r = Router();

  r.get('/', async (req, res) => {
    const filas = await db.todos(
      'SELECT * FROM registros WHERE usuario_id = ? ORDER BY fecha DESC, id DESC', req.usuarioId
    );
    res.json({ registros: filas.map(aJson) });
  });

  r.post('/', async (req, res) => {
    const { tipoId, fotoUri, fecha, iaTipoId, iaConfianza } = req.body ?? {};
    const puntos = PUNTOS_POR_TIPO[tipoId];
    if (puntos === undefined) throw new ErrorApi(400, 'Tipo de residuo desconocido.');
    const fechaValida = fecha && !Number.isNaN(Date.parse(fecha)) ? new Date(fecha).toISOString() : new Date().toISOString();
    const confianza = typeof iaConfianza === 'number' ? iaConfianza : null;
    const { lastInsertRowid } = await db.ejecutar(
      `INSERT INTO registros (usuario_id, tipo_id, puntos, foto_uri, ia_tipo_id, ia_confianza, fecha)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      req.usuarioId, tipoId, puntos, typeof fotoUri === 'string' ? fotoUri : null,
      PUNTOS_POR_TIPO[iaTipoId] !== undefined ? iaTipoId : null, confianza, fechaValida
    );
    res.status(201).json({ registro: aJson(await db.uno('SELECT * FROM registros WHERE id = ?', lastInsertRowid)) });
  });

  r.delete('/', async (req, res) => {
    await db.ejecutar('DELETE FROM registros WHERE usuario_id = ?', req.usuarioId);
    res.status(204).end();
  });

  return r;
}
