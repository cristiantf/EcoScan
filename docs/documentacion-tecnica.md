# EcoScan · Documentación técnica

Versión 1.1 · 2 de diciembre de 2026

EcoScan es una app multiplataforma (Android, iOS y web) para reciclar correctamente: el usuario fotografía un residuo, una IA local sugiere su tipo, la app indica en qué contenedor va, suma eco-puntos a su cuenta y muestra en un mapa los puntos de reciclaje, que los propios usuarios pueden ampliar. Este documento describe cómo está construida, cómo se configura y cómo se publica.

**Enlaces:** código en [github.com/cristiantf/EcoScan](https://github.com/cristiantf/EcoScan) · API publicada en `https://ecoscan-api-53w5.onrender.com` · proyecto EAS `@cristf/EcoScan`.

## Contenido

1. [Arquitectura](#1-arquitectura)
2. [Tecnologías y versiones](#2-tecnologías-y-versiones)
3. [Aplicación móvil](#3-aplicación-móvil)
4. [Servidor (API)](#4-servidor-api)
5. [Modelo de datos](#5-modelo-de-datos)
6. [Referencia de la API](#6-referencia-de-la-api)
7. [Autenticación y seguridad](#7-autenticación-y-seguridad)
8. [Clasificación con IA](#8-clasificación-con-ia)
9. [Configuración y variables de entorno](#9-configuración-y-variables-de-entorno)
10. [Desarrollo local](#10-desarrollo-local)
11. [Pruebas y verificación](#11-pruebas-y-verificación)
12. [Compilación y despliegue](#12-compilación-y-despliegue)
13. [Limitaciones conocidas](#13-limitaciones-conocidas)

## 1. Arquitectura

Tres piezas: la app (Expo), la API (Node.js en Render) y la base de datos (SQLite en Turso). La IA corre **dentro del celular**; el servidor nunca recibe fotos.

```mermaid
flowchart LR
  subgraph Celular["Celular (Expo / React Native)"]
    UI["Pantallas<br/>src/app"] --> LIB["Lógica<br/>src/lib · src/data"]
    LIB --> IA["MobileNet .tflite<br/>(TensorFlow Lite)"]
    LIB --> HW["Cámara · GPS · Mapa<br/>SecureStore · AsyncStorage"]
  end
  LIB -- "HTTPS + JSON<br/>Bearer JWT" --> API
  subgraph Render["Render (plan gratuito)"]
    API["Express 5<br/>server/src"]
  end
  API -- "libSQL" --> DB[("Turso<br/>SQLite en la nube")]
```

**Capas de la app.** Las pantallas (`src/app`) no llaman directamente al hardware ni al servidor: usan funciones de `src/lib` (API, sesión, IA, almacenamiento) y `src/data` (catálogos y acceso a puntos). Los archivos `.web.ts(x)` sustituyen a su par nativo cuando la app corre en el navegador.

## 2. Tecnologías y versiones

| Pieza | Tecnología | Versión |
| --- | --- | --- |
| App | Expo SDK · React Native · React | 58 · 0.88.1 · 19.3 |
| Navegación | Expo Router (rutas por archivos, `Stack.Protected`, `expo-router/js-tabs`) | 58 |
| Dispositivo | `expo-camera`, `expo-location`, `expo-haptics`, `react-native-maps` | 58 / 1.29 |
| Almacenamiento local | `expo-secure-store` (token), `@react-native-async-storage/async-storage` (copia del historial) | 58 / 2.2 |
| IA | `react-native-fast-tflite` (Nitro Modules), `expo-image-manipulator`, `jpeg-js`, MobileNet v1 cuantizado | 3.0 / 58 / 0.4 |
| Servidor | Node.js · Express · bcryptjs · jsonwebtoken · cors | ≥ 22.13 · 5.3 · 3.0 · 9.0 · 2.8 |
| Base de datos | `@libsql/client` (archivo SQLite local o Turso) | 0.18 |
| Infraestructura | EAS Build (APK), Render (API), Turso (BD) | planes gratuitos |

## 3. Aplicación móvil

### Navegación

```mermaid
flowchart TD
  R["_layout.tsx<br/>ProveedorSesion"] -->|sin sesión| A["acceso.tsx<br/>login / registro"]
  R -->|con sesión| T["(tabs)/_layout.tsx"]
  T --> E["index.tsx · Escanear"]
  T --> M["mapa.tsx · Mapa"]
  T --> H["historial.tsx · Historial"]
```

Mientras se valida el token guardado (`GET /api/auth/yo`) se muestra un indicador de carga. `Stack.Protected` hace que, al iniciar o cerrar sesión, Expo Router cambie de rama sin navegación manual.

### Módulos de `src/lib` y `src/data`

| Archivo | Responsabilidad |
| --- | --- |
| `lib/api.ts` | Cliente HTTP. Resuelve la URL del servidor, añade el token, convierte errores en `ErrorApi` (estado 0 = sin conexión) y avisa a la sesión ante un 401 |
| `lib/sesion.tsx` | Contexto React: `usuario`, `cargando`, `iniciarSesion`, `registrarse`, `cerrarSesion` |
| `lib/token.ts` / `.web.ts` | Guarda el JWT en SecureStore (cifrado) o en `localStorage` en la web |
| `lib/storage.ts` | Historial: lee de la API y guarda una copia en AsyncStorage para mostrarla sin conexión |
| `lib/clasificador.ts` / `.web.ts` | Carga el modelo y clasifica una foto (en la web devuelve `null`) |
| `lib/interpretar-ia.ts` | Lógica pura: probabilidades → sugerencia; decodificador base64 |
| `lib/estadisticas.ts` | Nivel, meta semanal (lunes a domingo), conteo por tipo, precisión de la IA |
| `lib/confirmar.ts` / `.web.ts` | Diálogo Sí/No con `Alert` o `window.confirm` |
| `data/residuos.ts` | Catálogo de 7 tipos: color, contenedor, consejo, eco-puntos, si es peligroso |
| `data/puntos.ts` | Acceso a `/api/puntos` y distancia con la fórmula de Haversine |
| `data/etiquetas-ia.ts` | 91 clases de ImageNet → tipo de residuo (generado desde el archivo de etiquetas) |
| `components/mapa-puntos.tsx` / `.web.tsx` | Mapa nativo (`react-native-maps`) o mapa web (OpenStreetMap + lista) |
| `components/formulario-punto.tsx` | `Modal` para crear un punto |

### Dirección del servidor (`lib/api.ts`)

1. `EXPO_PUBLIC_API_URL`, si existe. Es obligatoria en el APK; se inyecta al compilar desde EAS.
2. En desarrollo con Expo Go: la IP de la PC que sirve el bundle (`Constants.expoConfig.hostUri`) con el puerto 3000.
3. En otro caso, `http://localhost:3000`.

### Flujo de Escanear

```mermaid
sequenceDiagram
  actor U as Usuario
  participant P as Escanear
  participant C as clasificador
  participant S as API
  U->>P: Toma la foto
  P->>C: clasificarFoto(uri)
  C-->>P: { tipoId, confianza, etiqueta } o null
  P-->>U: Opción sugerida primero
  U->>P: Confirma o elige otro tipo
  P->>S: POST /api/registros { tipoId, fotoUri, iaTipoId, iaConfianza }
  S-->>P: 201 { registro con puntos calculados }
  P-->>U: Consejo + eco-puntos + vibración
```

La foto se queda en el celular: el servidor solo guarda su URI local, por eso en otro dispositivo el historial muestra el emoji del tipo en lugar de la foto.

## 4. Servidor (API)

```text
server/
├── src/
│   ├── index.js        # Carga .env, abre la BD, arranca Express en 0.0.0.0:PORT
│   ├── app.js          # crearApp({ db, secreto }): middlewares, rutas, manejo de errores
│   ├── db.js           # @libsql/client: esquema, datos iniciales, interfaz uno/todos/ejecutar
│   ├── auth.js         # ErrorApi, firmarToken, requiereSesion
│   ├── residuos.js     # Eco-puntos por tipo (deben coincidir con src/data/residuos.ts)
│   └── rutas/          # auth.js, registros.js, puntos.js
├── test/api.test.js    # 5 pruebas con node --test
├── .env.example
└── package.json
```

`crearApp` recibe la base de datos y el secreto como parámetros, lo que permite probarla con una base en memoria. Express 5 captura los errores lanzados en funciones `async`; el manejador final responde siempre `{ "error": "mensaje" }` con el código adecuado y registra en consola solo los errores 500.

## 5. Modelo de datos

```mermaid
erDiagram
  usuarios ||--o{ registros : "tiene"
  usuarios |o--o{ puntos : "crea"
  usuarios {
    INTEGER id PK
    TEXT nombre
    TEXT email UK "COLLATE NOCASE"
    TEXT password_hash "bcrypt"
    TEXT creado_en
  }
  registros {
    INTEGER id PK
    INTEGER usuario_id FK
    TEXT tipo_id
    INTEGER puntos "calculado por el servidor"
    TEXT foto_uri
    TEXT ia_tipo_id "sugerencia de la IA"
    REAL ia_confianza
    TEXT fecha "ISO 8601"
  }
  puntos {
    INTEGER id PK
    TEXT nombre
    TEXT acepta
    REAL lat
    REAL lng
    INTEGER creado_por FK "NULL en los iniciales"
    TEXT creado_en
  }
```

El esquema se crea con `CREATE TABLE IF NOT EXISTS` al arrancar. Si la tabla `puntos` está vacía se cargan 3 puntos de ejemplo (Esmeraldas) sin dueño, que nadie puede borrar. Índice: `registros(usuario_id, fecha DESC)`.

## 6. Referencia de la API

Base: `https://ecoscan-api-53w5.onrender.com/api`. Cuerpo y respuestas en JSON. Las rutas con 🔒 exigen `Authorization: Bearer <token>`.

| Método | Ruta | Cuerpo | Respuesta | Errores |
| --- | --- | --- | --- | --- |
| GET | `/salud` | — | `200 {ok:true}` | — |
| POST | `/auth/registro` | `{nombre, email, password}` | `201 {token, usuario}` | 400 validación · 409 correo existente |
| POST | `/auth/login` | `{email, password}` | `200 {token, usuario}` | 401 credenciales |
| GET 🔒 | `/auth/yo` | — | `200 {usuario}` | 401 |
| GET 🔒 | `/registros` | — | `200 {registros:[…]}` (más recientes primero) | 401 |
| POST 🔒 | `/registros` | `{tipoId, fotoUri?, fecha?, iaTipoId?, iaConfianza?}` | `201 {registro}` | 400 tipo desconocido · 401 |
| DELETE 🔒 | `/registros` | — | `204` | 401 |
| GET | `/puntos` | — | `200 {puntos:[…]}` | — |
| POST 🔒 | `/puntos` | `{nombre, acepta?, lat, lng}` | `201 {punto}` | 400 validación · 401 |
| DELETE 🔒 | `/puntos/:id` | — | `204` | 403 no es el creador · 404 · 401 |

**Validaciones:** nombre ≥ 2 caracteres; correo con formato válido; contraseña ≥ 6; nombre de punto entre 3 y 80 caracteres; `acepta` ≤ 120; latitud y longitud dentro de rango. Cuerpo JSON máximo 100 KB.

Ejemplo:

```bash
curl -X POST https://ecoscan-api-53w5.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@correo.com","password":"secreta123"}'
# {"token":"eyJhbGciOi...","usuario":{"id":1,"nombre":"Ana","email":"ana@correo.com","creadoEn":"..."}}
```

## 7. Autenticación y seguridad

```mermaid
sequenceDiagram
  participant A as App
  participant S as API
  participant D as BD
  A->>S: POST /auth/login {email, password}
  S->>D: SELECT usuario por email
  S->>S: bcrypt.compare(password, hash)
  S-->>A: {token JWT (30 días), usuario}
  A->>A: Guarda el token en SecureStore
  A->>S: GET /registros + Bearer token
  S->>S: jwt.verify → usuarioId
  S->>D: SELECT … WHERE usuario_id = ?
  S-->>A: registros del usuario
```

- **Contraseñas:** `bcrypt` con costo 10; nunca se devuelven ni se registran.
- **Tokens:** JWT HS256 firmado con `JWT_SECRET` (generado por Render), con `sub` = id de usuario y vencimiento de 30 días. Un 401 cierra la sesión en la app.
- **Mensajes neutros:** login responde igual si el correo no existe o la contraseña es incorrecta.
- **Integridad:** los eco-puntos los calcula el servidor desde `tipoId`; los registros se filtran siempre por `usuario_id`; solo el creador borra un punto.
- **SQL:** todas las consultas usan parámetros (`?`), sin concatenar datos del usuario.
- **Secretos fuera del repositorio:** `server/.env`, el token de Turso y la clave de Google Maps (variable *sensitive* de EAS leída en `app.config.js`).
- **CORS abierto** (`cors()`) para la versión web; la API no usa cookies, así que no expone sesiones a otros sitios.
- **Pendiente para producción real:** límite de intentos de login, recuperación de contraseña, restricción de la clave de Google Maps por paquete y SHA-1, y desactivar `usesCleartextTraffic` si solo se usa HTTPS.

## 8. Clasificación con IA

```mermaid
flowchart LR
  F["Foto<br/>(cámara)"] --> C["Recorte central<br/>y 224×224<br/>expo-image-manipulator"]
  C --> J["JPEG base64 → RGB<br/>jpeg-js"]
  J --> M["MobileNet v1 uint8<br/>react-native-fast-tflite"]
  M --> P["1001 probabilidades<br/>(salida / 255)"]
  P --> T["Suma por tipo<br/>etiquetas-ia.ts"]
  T --> S{"¿≥ 15 %?"}
  S -- sí --> SUG["Sugerencia"]
  S -- no --> NO["Sin sugerencia"]
```

- **Modelo:** `assets/modelo/mobilenet_v1_quant.tflite` (4,3 MB, entrada `uint8 [1,224,224,3]`, salida `uint8 [1,1001]`), de TensorFlow, licencia Apache 2.0. Se empaqueta gracias a `metro.config.js` (`assetExts.push('tflite')`).
- **Carga diferida:** `react-native-fast-tflite` crea objetos nativos al importarse, por eso se carga con `require()` dentro de `try/catch`. En Expo Go y web `iaDisponible()` es `false` y la app sigue funcionando.
- **Modelos float32:** si `inputs[0].dataType` es `float32`, la entrada se normaliza a `[-1, 1]` y la salida se lee como `Float32Array`, para poder cambiar a un modelo entrenado (p. ej. Teachable Machine).
- **Medición:** cada registro guarda `ia_tipo_id` e `ia_confianza`; Historial muestra cuántas sugerencias coincidieron con la elección del usuario.

## 9. Configuración y variables de entorno

| Variable | Dónde | Uso |
| --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | EAS (`preview`, `production`, texto plano) · `.env` local opcional | URL de la API en el APK |
| `GOOGLE_MAPS_API_KEY` | EAS (*sensitive*) | Clave de Google Maps para Android, vía `app.config.js` |
| `PORT` | `server/.env` · Render (automático) | Puerto HTTP (3000 local, 10000 en Render) |
| `JWT_SECRET` | `server/.env` · Render (`generateValue`) | Firma de los tokens; obligatoria si `NODE_ENV=production` |
| `TURSO_DATABASE_URL` | Render | `libsql://ecoscan-….turso.io`; sin ella se usa un archivo local |
| `TURSO_AUTH_TOKEN` | Render | Token de Turso |
| `DB_PATH` | `server/.env` (opcional) | Ruta del archivo SQLite local |
| `NODE_ENV` | Render (`production`) | Exige `JWT_SECRET` y avisa si no hay Turso |

Archivos de configuración: `app.json` (permisos, plugins, `usesCleartextTraffic`), `app.config.js` (clave de Maps), `eas.json` (perfiles), `metro.config.js` (`.tflite` y exclusión de `server/`), `render.yaml` (servicio de Render).

## 10. Desarrollo local

```bash
# Terminal 1: API (http://localhost:3000, muestra también las IP de la red)
cd server && npm install && cp .env.example .env && npm start

# Terminal 2: app
npm install && npx expo start -c
```

Celular y PC en la misma Wi-Fi; aceptar el aviso del Firewall de Windows para Node.js. Para usar la API publicada desde Expo Go, crear `.env` en la raíz con `EXPO_PUBLIC_API_URL=https://ecoscan-api-53w5.onrender.com`. La IA no funciona en Expo Go.

## 11. Pruebas y verificación

| Comando | Qué comprueba |
| --- | --- |
| `cd server && npm test` | 5 pruebas de la API: registro/login/`yo`, validaciones, privacidad y cálculo de puntos, permisos de los puntos, JSON inválido y 404 |
| `npx tsc --noEmit` | Tipos de toda la app |
| `npx expo lint` | Reglas de React y del React Compiler |
| `npx expo-doctor` | Dependencias y configuración (un aviso esperado sobre `react-native-fast-tflite`) |
| `npx expo export --platform android` / `web` | Que el bundle compila, incluido el modelo |

La interpretación de la IA y el decodificador base64 se verificaron con una imagen JPEG real; la ejecución del modelo en el dispositivo se verifica en el APK. Los problemas encontrados y sus soluciones están en [BITACORA.md](../BITACORA.md).

## 12. Compilación y despliegue

**API.** Cada `git push` a `main` vuelve a desplegar el servicio `ecoscan-api` en Render según [render.yaml](../render.yaml) (`rootDir: server`, `npm ci`, `npm start`, comprobación de salud en `/api/salud`). El log debe mostrar `Base de datos: Turso (…)`. El plan gratuito se duerme tras 15 minutos sin tráfico (primer acceso: 30–60 s).

**App.** APK instalable con:

```bash
npx eas-cli@latest build -p android --profile preview
```

EAS carga las variables del entorno `preview` (`EXPO_PUBLIC_API_URL`, `GOOGLE_MAPS_API_KEY`) y firma con la llave guardada en la cuenta. El plan gratuito permite 15 compilaciones de Android al mes en cola de baja prioridad. Para Google Play: perfil `production` (AAB) y `eas submit`.

## 13. Limitaciones conocidas

- MobileNet no fue entrenado con residuos: no reconoce pilas ni latas de bebida y puede confundir objetos parecidos.
- Las fotos no se suben al servidor; en otro dispositivo el historial muestra el emoji del tipo.
- Sin recuperación de contraseña ni límite de intentos de login.
- Los 3 puntos iniciales son de ejemplo; los contenedores siguen la NTE INEN 2841 y deben ajustarse a la ordenanza de cada cantón.
- El servidor gratuito tiene arranque en frío y la base gratuita de Turso tiene cuotas mensuales de lectura y escritura.
- La versión web no tiene IA ni mapa nativo (usa OpenStreetMap).
