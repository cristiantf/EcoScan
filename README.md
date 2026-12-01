# EcoScan ♻️

App móvil multiplataforma (Android e iOS) hecha con **React Native 0.88 + Expo SDK 58 + Expo Router** que ayuda a reciclar correctamente: el usuario fotografía un residuo, elige su tipo, recibe un consejo de reciclaje, gana *eco-puntos* y encuentra en el mapa el punto de reciclaje más cercano.

![Logo de EcoScan](assets/logo-preview.png)

**Logo:** una hoja (*Eco*) dentro del marco de enfoque de una cámara (*Scan*), sobre un degradado de los verdes de la app. Se genera con `python scripts/generar-logo.py assets/images assets` (requiere Pillow).

## Funcionalidades

| Pestaña | Qué hace | Módulos |
| --- | --- | --- |
| **Escanear** | Toma la foto, permite elegir el tipo de residuo, muestra contenedor, consejo y eco-puntos, y vibra al guardar | `expo-camera`, `expo-haptics` |
| **Mapa** | Muestra tu ubicación, los puntos de reciclaje y el más cercano (fórmula de Haversine) | `expo-location`, `react-native-maps` |
| **Historial** | Lista los registros, total de eco-puntos, nivel, **meta semanal** y **estadísticas por tipo** | `@react-native-async-storage/async-storage` |

### Mejoras propias implementadas (retos de la guía)

1. **Reto 2 – Nuevo residuo:** se agregaron *Electrónicos* (RAEE) y *Pilas y baterías*, marcados como residuo peligroso con su consejo de manejo.
2. **Reto 3 – Estadísticas:** en Historial se muestra cuántos residuos se registraron de cada tipo.
3. **Reto 4 – Metas semanales:** barra de progreso hacia 100 eco-puntos por semana (lunes a domingo).

Otras mejoras sobre el código base de la guía:

- Si el permiso de cámara se negó de forma permanente, se ofrece el botón **Abrir Ajustes**.
- Se evita guardar el mismo residuo dos veces por doble toque.
- Botón para volver a tomar la foto antes de clasificar.
- Confirmación antes de borrar el historial.
- Manejo de error si el GPS está apagado o el historial guardado está dañado.

## Requisitos

- Node.js 22 o superior
- App **Expo Go** (compatible con SDK 58) en el celular
- Computadora y celular en la misma red Wi-Fi (o usar `--tunnel`)

## Ejecución

```bash
npm install
npx expo start          # escanea el QR con Expo Go (Android) o la cámara (iPhone)
npx expo start --tunnel # si el QR no conecta (redes distintas)
npx expo start -c       # limpia la caché
```

## Verificación del código

```bash
npx tsc --noEmit   # tipos
npx expo lint      # estilo y reglas de React
npx expo-doctor    # dependencias y configuración
```

## Estructura

> La plantilla actual de `create-expo-app` (SDK 58) coloca el código dentro de `src/`, por eso las carpetas de la guía (`app/`, `data/`, `lib/`) están en `src/`. Los imports usan el alias `@/` → `src/`.

```text
EcoScan/
├── src/
│   ├── app/
│   │   ├── _layout.tsx          # Navegación raíz (Stack)
│   │   └── (tabs)/
│   │       ├── _layout.tsx      # Barra de pestañas
│   │       ├── index.tsx        # Pantalla Escanear
│   │       ├── mapa.tsx         # Pantalla Mapa
│   │       └── historial.tsx    # Pantalla Historial
│   ├── data/
│   │   ├── residuos.ts          # Tipos de residuo y consejos
│   │   └── puntos.ts            # Puntos de reciclaje + distanciaKm (Haversine)
│   └── lib/
│       ├── storage.ts           # Guardar y leer el historial (AsyncStorage)
│       └── estadisticas.ts      # Nivel, meta semanal, conteo por tipo
├── app.json                     # Configuración y textos de permisos
├── eas.json                     # Perfiles de compilación EAS
├── investigacion.md             # Respuestas de la investigación guiada
└── BITACORA.md                  # Bitácora de errores
```

**Arquitectura en 3 capas:** las pantallas (`src/app`) nunca hablan directo con el hardware; piden los datos a `src/data` y `src/lib`, y estos usan los módulos de Expo.

## Compilar un APK con EAS

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

El perfil `preview` de [eas.json](eas.json) genera un APK instalable. Para el mapa dentro del APK, Android necesita una clave de Google Maps en `app.json` → `android.config.googleMaps.apiKey`.

## Pendiente antes de entregar

- [ ] Reemplazar los puntos de ejemplo de [src/data/puntos.ts](src/data/puntos.ts) por puntos reales de tu ciudad.
- [ ] Ajustar el campo `contenedor` en [src/data/residuos.ts](src/data/residuos.ts) según la ordenanza de tu cantón.
- [ ] Capturas de las tres pestañas en el celular y video (máx. 3 min).
