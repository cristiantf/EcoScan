// Base de datos SQLite con @libsql/client.
// - En tu PC: un archivo local (file:datos/ecoscan.db).
// - Publicado: Turso (SQLite en la nube), con TURSO_DATABASE_URL y TURSO_AUTH_TOKEN.
// - En las pruebas: en memoria (':memory:').
// Es el mismo SQL en los tres casos.
import { createClient } from '@libsql/client';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const PUNTOS_INICIALES = [
  { nombre: 'Punto Verde Malecón', acepta: 'Plástico, vidrio, metal', lat: 0.965, lng: -79.653 },
  { nombre: 'Centro de acopio Municipal', acepta: 'Papel, cartón, plástico', lat: 0.959, lng: -79.656 },
  { nombre: 'Ecopunto Instituto', acepta: 'Todos los reciclables', lat: 0.972, lng: -79.649 },
];

const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS usuarios (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre        TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    creado_en     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS registros (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id    INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    tipo_id       TEXT NOT NULL,
    puntos        INTEGER NOT NULL,
    foto_uri      TEXT,
    ia_tipo_id    TEXT,     -- lo que sugirió la IA (para medir su precisión)
    ia_confianza  REAL,
    fecha         TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_registros_usuario ON registros(usuario_id, fecha DESC);

  CREATE TABLE IF NOT EXISTS puntos (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre      TEXT NOT NULL,
    acepta      TEXT NOT NULL,
    lat         REAL NOT NULL,
    lng         REAL NOT NULL,
    creado_por  INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    creado_en   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
`;

/**
 * Abre (o crea) la base de datos y aplica el esquema.
 * @param {{ url: string, authToken?: string }} opciones  url: 'file:ruta.db', ':memory:' o 'libsql://...'
 */
export async function abrirBaseDatos({ url, authToken }) {
  // Archivo local: crea su carpeta si no existe (index.js siempre pasa una ruta absoluta).
  if (url.startsWith('file:')) mkdirSync(dirname(url.slice('file:'.length)), { recursive: true });
  const cliente = createClient({ url, authToken });

  // Interfaz mínima que usan las rutas (todas las funciones son async).
  const db = {
    /** Primera fila o undefined. */
    uno: async (sql, ...args) => (await cliente.execute({ sql, args })).rows[0],
    /** Todas las filas. */
    todos: async (sql, ...args) => (await cliente.execute({ sql, args })).rows,
    /** INSERT/UPDATE/DELETE: devuelve el id insertado y las filas afectadas. */
    ejecutar: async (sql, ...args) => {
      const r = await cliente.execute({ sql, args });
      return { lastInsertRowid: r.lastInsertRowid === undefined ? undefined : Number(r.lastInsertRowid), cambios: r.rowsAffected };
    },
    cerrar: () => cliente.close(),
  };

  await cliente.executeMultiple(ESQUEMA);

  // Carga los puntos de ejemplo solo la primera vez.
  const { total } = await db.uno('SELECT COUNT(*) AS total FROM puntos');
  if (Number(total) === 0) {
    await cliente.batch(
      PUNTOS_INICIALES.map((p) => ({
        sql: 'INSERT INTO puntos (nombre, acepta, lat, lng) VALUES (?, ?, ?, ?)',
        args: [p.nombre, p.acepta, p.lat, p.lng],
      })),
      'write'
    );
  }
  return db;
}
