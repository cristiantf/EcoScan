// Base de datos SQLite usando el módulo integrado de Node (node:sqlite).
// No necesita instalar nada ni compilar código nativo.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const PUNTOS_INICIALES = [
  { nombre: 'Punto Verde Malecón', acepta: 'Plástico, vidrio, metal', lat: 0.965, lng: -79.653 },
  { nombre: 'Centro de acopio Municipal', acepta: 'Papel, cartón, plástico', lat: 0.959, lng: -79.656 },
  { nombre: 'Ecopunto Instituto', acepta: 'Todos los reciclables', lat: 0.972, lng: -79.649 },
];

/** Abre (o crea) la base de datos y aplica el esquema. Usa ':memory:' para pruebas. */
export function abrirBaseDatos(ruta) {
  if (ruta !== ':memory:') mkdirSync(dirname(ruta), { recursive: true });
  const db = new DatabaseSync(ruta);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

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
  `);

  // Carga los puntos de ejemplo solo la primera vez.
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM puntos').get();
  if (total === 0) {
    const insertar = db.prepare('INSERT INTO puntos (nombre, acepta, lat, lng) VALUES (?, ?, ?, ?)');
    for (const p of PUNTOS_INICIALES) insertar.run(p.nombre, p.acepta, p.lat, p.lng);
  }
  return db;
}
