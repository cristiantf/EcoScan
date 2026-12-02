# EcoScan ♻️

App móvil multiplataforma (Android, iOS y web) hecha con **React Native 0.88 + Expo SDK 58 + Expo Router** que ayuda a reciclar correctamente: el usuario fotografía un residuo, **la IA sugiere su tipo**, recibe un consejo de reciclaje, gana *eco-puntos* que se guardan en **su cuenta**, y encuentra en el mapa el punto de reciclaje más cercano, **pudiendo agregar puntos nuevos que ven todos los usuarios**.

![Logo de EcoScan](assets/logo-preview.png)

**Logo:** una hoja (*Eco*) dentro del marco de enfoque de una cámara (*Scan*), sobre un degradado de los verdes de la app. Se genera con `python scripts/generar-logo.py assets/images assets` (requiere Pillow).

## Documentación

- [Guía de uso gráfica](docs/guia-de-uso.html): cómo usar cada pantalla, para usuarios finales (ábrela en el navegador).
- [Documentación técnica](docs/documentacion-tecnica.md): arquitectura, API, base de datos, IA, despliegue.
- [Guía del curso](docs/guia-del-curso.md): guía de investigación y aprendizaje autónomo actualizada.

## Funcionalidades

| Pantalla | Qué hace | Tecnología |
| --- | --- | --- |
| **Acceso** | Crear cuenta e iniciar sesión. La sesión queda guardada de forma cifrada | API propia + `expo-secure-store` |
| **Escanear** | Toma la foto, **la IA sugiere el tipo de residuo**, muestra contenedor, consejo y eco-puntos, y vibra al guardar | `expo-camera`, `react-native-fast-tflite`, `expo-haptics` |
| **Mapa** | Tu ubicación, los puntos de reciclaje compartidos y el más cercano. **Mantén presionado el mapa** (o usa «＋ Punto aquí») para agregar un punto | `expo-location`, `react-native-maps` |
| **Historial** | Registros guardados en el servidor, total de eco-puntos, nivel, meta semanal, estadísticas por tipo y precisión de la IA | API propia + copia sin conexión en `AsyncStorage` |

### Mejoras propias implementadas (retos de la guía)

1. **Reto 2 – Nuevo residuo:** *Electrónicos* (RAEE) y *Pilas y baterías*, marcados como peligrosos.
2. **Reto 3 – Estadísticas:** cuántos residuos se registraron de cada tipo.
3. **Reto 4 – Metas semanales:** barra de progreso hacia 100 eco-puntos por semana.
4. **Reto 6 – Clasificación automática con IA:** modelo MobileNet (TensorFlow Lite) ejecutado **dentro del celular**, sin internet (ver abajo).
5. **Cuentas de usuario y servidor propio:** API en Node.js + Express + SQLite con contraseñas cifradas (bcrypt) y tokens JWT.
6. **Puntos de reciclaje colaborativos:** cualquier usuario agrega puntos; solo quien lo creó puede borrarlo.

## Arquitectura

```text
┌──────────── App (Expo) ────────────┐        ┌────────── server/ ──────────┐
│ src/app      pantallas             │  HTTP  │ Express 5                   │
│ src/lib      api, sesión, IA, ...  │ ─────▶ │  /api/auth      cuentas     │
│ src/data     residuos, puntos      │  JSON  │  /api/registros progreso    │
│ assets/modelo  MobileNet .tflite   │ ◀───── │  /api/puntos    mapa        │
└────────────────────────────────────┘  JWT   │ SQLite (archivo o Turso)    │
                                               └─────────────────────────────┘
```

Las pantallas nunca hablan directo con el hardware ni con el servidor: usan `src/lib` y `src/data`.

## Cómo ejecutar

Necesitas **Node.js 22.13 o superior**, y el celular y la PC en la **misma red Wi-Fi**.

### 1. Servidor (una terminal)

```bash
cd server
npm install
cp .env.example .env      # y cambia JWT_SECRET por una cadena aleatoria
npm start
```

Al arrancar muestra las direcciones de la red, p. ej. `En tu red: http://192.168.1.14:3000`. La primera vez, **Windows preguntará si permite a Node.js en redes privadas: acepta**, o el celular no podrá conectarse.

### 2. App (otra terminal)

```bash
npm install
npx expo start -c
```

En **Expo Go** la app detecta sola la IP de tu PC y usa el puerto 3000. Si no conecta, define la dirección a mano en un archivo `.env` en la raíz:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.14:3000
```

> **IA en Expo Go:** el modelo usa código nativo (`react-native-fast-tflite`), que Expo Go no incluye. En Expo Go y en la web todo funciona menos la sugerencia; para probar la IA instala el APK.

### Pruebas del servidor

```bash
cd server
npm test     # 5 pruebas: registro/login, privacidad de registros, puntos compartidos, validaciones
```

## API del servidor

| Método y ruta | Sesión | Qué hace |
| --- | --- | --- |
| `POST /api/auth/registro` | — | `{nombre, email, password}` → `{token, usuario}` |
| `POST /api/auth/login` | — | `{email, password}` → `{token, usuario}` |
| `GET /api/auth/yo` | ✔ | Datos del usuario conectado |
| `GET /api/registros` | ✔ | Historial del usuario |
| `POST /api/registros` | ✔ | `{tipoId, fotoUri, fecha, iaTipoId, iaConfianza}`. **El servidor calcula los eco-puntos** |
| `DELETE /api/registros` | ✔ | Borra el historial del usuario |
| `GET /api/puntos` | — | Todos los puntos de reciclaje |
| `POST /api/puntos` | ✔ | `{nombre, acepta, lat, lng}` |
| `DELETE /api/puntos/:id` | ✔ | Solo el creador del punto |

La sesión se envía como `Authorization: Bearer <token>`. Las contraseñas se guardan con **bcrypt**, nunca en texto plano.

## Cómo funciona la IA

1. La foto se recorta al centro y se reduce a 224 × 224 píxeles (`expo-image-manipulator`) y se convierte a bytes RGB (`jpeg-js`).
2. **MobileNet v1** cuantizado ([assets/modelo/](assets/modelo/), 4,3 MB, licencia Apache 2.0) devuelve la probabilidad de 1000 objetos de ImageNet.
3. [src/data/etiquetas-ia.ts](src/data/etiquetas-ia.ts) asigna 91 de esos objetos a tipos de residuo (*water bottle* → Plástico, *beer bottle* → Vidrio, *banana* → Orgánico, *cellular telephone* → Electrónicos…) y se suman las probabilidades por tipo.
4. Si el tipo ganador supera el 15 %, se muestra como sugerencia y se pone primero; **el usuario siempre confirma**. Se guarda qué sugirió la IA para medir su precisión en Historial.

**Limitaciones:** MobileNet no fue entrenado con residuos: no reconoce *pilas* ni latas de bebida, y confunde objetos parecidos. Para mejorarlo se puede entrenar un modelo propio (p. ej. con Teachable Machine y el dataset TrashNet), exportarlo a `.tflite`, reemplazar el archivo y la tabla de etiquetas; [src/lib/clasificador.ts](src/lib/clasificador.ts) ya soporta modelos `float32`.

## Estructura

```text
EcoScan/
├── src/
│   ├── app/
│   │   ├── _layout.tsx          # Sesión + rutas protegidas (Stack.Protected)
│   │   ├── acceso.tsx           # Iniciar sesión / crear cuenta
│   │   └── (tabs)/              # Escanear, Mapa, Historial
│   ├── components/
│   │   ├── mapa-puntos.tsx      # Mapa nativo (react-native-maps)
│   │   ├── mapa-puntos.web.tsx  # Mapa web (OpenStreetMap)
│   │   └── formulario-punto.tsx # Ventana para crear un punto
│   ├── data/
│   │   ├── residuos.ts          # Tipos de residuo y consejos
│   │   ├── puntos.ts            # API de puntos + distanciaKm (Haversine)
│   │   └── etiquetas-ia.ts      # Objeto de ImageNet → tipo de residuo
│   └── lib/
│       ├── api.ts               # Cliente HTTP y dirección del servidor
│       ├── sesion.tsx           # Contexto de sesión (login, registro, salir)
│       ├── token.ts / .web.ts   # Token en SecureStore / localStorage
│       ├── storage.ts           # Historial (servidor + copia sin conexión)
│       ├── clasificador.ts      # IA con TensorFlow Lite (.web.ts: sin IA)
│       ├── interpretar-ia.ts    # Probabilidades → sugerencia (lógica pura)
│       ├── estadisticas.ts      # Nivel, meta semanal, conteo, precisión IA
│       └── confirmar.ts / .web.ts
├── server/                      # API: Express + SQLite (ver arriba)
├── assets/modelo/               # mobilenet_v1_quant.tflite
├── app.json / app.config.js     # Configuración, permisos, clave de Maps
├── eas.json                     # Perfiles de compilación EAS
├── investigacion.md             # Investigación guiada
└── BITACORA.md                  # Bitácora de errores
```

## Publicar el servidor gratis (Render + Turso)

El plan gratuito de Render borra los archivos del servidor al reiniciarse, así que la base de datos vive en **Turso** (SQLite en la nube, plan gratuito). El código es el mismo: `server/src/db.js` usa un archivo local o Turso según las variables de entorno.

1. **Turso:** en [app.turso.tech](https://app.turso.tech) crea una base llamada `ecoscan` y genera un token. Copia la URL (`libsql://ecoscan-....turso.io`) y el token.
2. **Render:** en [dashboard.render.com](https://dashboard.render.com) → **New → Blueprint** → elige este repositorio. Render lee [render.yaml](render.yaml) y pide `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN`; `JWT_SECRET` lo genera solo.
3. Al terminar, la API queda en `https://ecoscan-api.onrender.com` (o el nombre que asigne Render). Comprueba `.../api/salud` → `{"ok":true}`.

> **Plan gratuito de Render:** el servidor se duerme tras 15 minutos sin uso y la primera petición después tarda unos 30–60 s en despertarlo.

## Compilar el APK con EAS

```bash
npx eas-cli@latest build -p android --profile preview
```

- **Clave de Google Maps:** variable `GOOGLE_MAPS_API_KEY` (*sensitive*) en EAS, leída en [app.config.js](app.config.js).
- **Dirección del servidor:** el APK no tiene Expo Go para adivinar la IP, así que necesita `EXPO_PUBLIC_API_URL` en EAS:
  ```bash
  npx eas-cli@latest env:create --name EXPO_PUBLIC_API_URL --value http://192.168.1.14:3000 --environment preview --visibility plaintext
  ```
  Con el servidor publicado en Render usa su dirección `https://...onrender.com`, que funciona desde cualquier red.
- `usesCleartextTraffic` está activado en [app.json](app.json) para permitir `http://` hacia el servidor de la red local; si publicas el servidor con `https://`, puedes desactivarlo.

## Pendiente antes de entregar

- [ ] Agregar desde la app puntos de reciclaje reales de tu ciudad (los 3 iniciales son de ejemplo).
- [ ] Ajustar el campo `contenedor` en [src/data/residuos.ts](src/data/residuos.ts) según la ordenanza de tu cantón.
- [ ] Capturas reales de las pantallas (la guía de uso usa ilustraciones) en el celular y video (máx. 3 min).
