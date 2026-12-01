import { randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { abrirBaseDatos } from './db.js';
import { crearApp } from './app.js';

// Lee server/.env si existe (Node 22+ lo soporta sin librerías).
try {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch {
  /* sin archivo .env: se usan las variables del sistema */
}

const PUERTO = Number(process.env.PORT ?? 3000);
const RUTA_DB = process.env.DB_PATH ?? fileURLToPath(new URL('../datos/ecoscan.db', import.meta.url));

let secreto = process.env.JWT_SECRET;
if (!secreto) {
  if (process.env.NODE_ENV === 'production') {
    console.error('Falta la variable JWT_SECRET.');
    process.exit(1);
  }
  secreto = randomBytes(32).toString('hex');
  console.warn('⚠️  JWT_SECRET no está definido: se usa uno temporal (las sesiones se cierran al reiniciar). Crea server/.env.');
}

const app = crearApp({ db: abrirBaseDatos(RUTA_DB), secreto });

app.listen(PUERTO, '0.0.0.0', () => {
  console.log(`✅ API de EcoScan escuchando en el puerto ${PUERTO}`);
  console.log(`   Base de datos: ${RUTA_DB}`);
  // Muestra las IP de la red local: el celular debe usar una de estas.
  for (const lista of Object.values(networkInterfaces())) {
    for (const red of lista ?? []) {
      if (red.family === 'IPv4' && !red.internal) console.log(`   En tu red: http://${red.address}:${PUERTO}`);
    }
  }
});
