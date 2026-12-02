import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { ErrorApi, firmarToken, requiereSesion } from '../auth.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publico = (u) => ({ id: Number(u.id), nombre: u.nombre, email: u.email, creadoEn: u.creado_en });

export function rutasAuth(db, secreto) {
  const r = Router();

  r.post('/registro', async (req, res) => {
    const nombre = String(req.body?.nombre ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    if (nombre.length < 2) throw new ErrorApi(400, 'Escribe tu nombre.');
    if (!EMAIL.test(email)) throw new ErrorApi(400, 'El correo no es válido.');
    if (password.length < 6) throw new ErrorApi(400, 'La contraseña debe tener al menos 6 caracteres.');
    if (await db.uno('SELECT 1 FROM usuarios WHERE email = ?', email)) {
      throw new ErrorApi(409, 'Ya existe una cuenta con ese correo.');
    }
    const hash = await bcrypt.hash(password, 10);
    const { lastInsertRowid } = await db.ejecutar(
      'INSERT INTO usuarios (nombre, email, password_hash) VALUES (?, ?, ?)', nombre, email, hash
    );
    const usuario = await db.uno('SELECT * FROM usuarios WHERE id = ?', lastInsertRowid);
    res.status(201).json({ token: firmarToken(usuario, secreto), usuario: publico(usuario) });
  });

  r.post('/login', async (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const usuario = await db.uno('SELECT * FROM usuarios WHERE email = ?', email);
    // Mismo mensaje si no existe el correo o la contraseña es incorrecta (no revela qué correos existen).
    if (!usuario || !(await bcrypt.compare(password, usuario.password_hash))) {
      throw new ErrorApi(401, 'Correo o contraseña incorrectos.');
    }
    res.json({ token: firmarToken(usuario, secreto), usuario: publico(usuario) });
  });

  r.get('/yo', requiereSesion(secreto), async (req, res) => {
    const usuario = await db.uno('SELECT * FROM usuarios WHERE id = ?', req.usuarioId);
    if (!usuario) throw new ErrorApi(401, 'La cuenta ya no existe.');
    res.json({ usuario: publico(usuario) });
  });

  return r;
}
