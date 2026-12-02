# Guía de investigación y aprendizaje autónomo: App móvil multiplataforma con React Native y Expo

Nov 27, 2026 · @Cristian · **Actualizada el 2 de diciembre de 2026** con la plantilla real de Expo SDK 58 y la ampliación (servidor, cuentas, IA y puntos compartidos).

## 1. Datos generales y objetivos

Al terminar esta guía, el estudiante habrá investigado los fundamentos del desarrollo móvil multiplataforma y construido, paso a paso, **EcoScan**: una app de reciclaje que funciona en Android e iOS con un solo código fuente. En la **ampliación** (sección 7) la app gana cuentas de usuario con un servidor propio publicado en internet, puntos de reciclaje que crean los propios usuarios y una IA que sugiere el tipo de residuo desde la foto.

Proyecto de referencia completo: [github.com/cristiantf/EcoScan](https://github.com/cristiantf/EcoScan).

| Campo | Detalle |
| --- | --- |
| Asignatura | Desarrollo de aplicaciones móviles |
| Carrera | Tecnología Superior en Desarrollo de Software |
| Modalidad | Aprendizaje autónomo (investigación + práctica) |
| Tiempo estimado | 12 horas la parte base (4 h investigación, 8 h práctica) + 6 horas la ampliación |
| Tecnologías | React Native 0.88, Expo SDK 58, Expo Router, TypeScript · Ampliación: Node.js, Express 5, SQLite/Turso, JWT, TensorFlow Lite, Render |
| Requisitos previos | HTML, CSS y JavaScript básico (funciones, arreglos, objetos) |

### Objetivo general

Desarrollar una aplicación móvil multiplataforma funcional con React Native y Expo, aplicando la investigación autónoma para resolver problemas reales de la comunidad.

### Objetivos específicos

1. Explicar qué es una app multiplataforma y en qué se diferencia de una nativa y de una web.
2. Configurar el entorno de desarrollo con Node.js, Expo y Expo Go.
3. Construir interfaces con componentes, estilos y navegación por pestañas.
4. Usar funciones del dispositivo: cámara, ubicación (GPS), mapa y almacenamiento local.
5. Compilar y distribuir la app con EAS Build.
6. *(Ampliación)* Construir una API REST con Node.js y Express, con cuentas de usuario seguras (bcrypt + JWT) y base de datos SQLite.
7. *(Ampliación)* Ejecutar un modelo de IA (TensorFlow Lite) dentro del celular para clasificar imágenes sin internet.
8. *(Ampliación)* Publicar el servidor en un hosting gratuito y conectar la app publicada a él.

## 2. Marco teórico

Una app multiplataforma se escribe una sola vez y se ejecuta en Android e iOS; React Native lo logra dibujando componentes nativos reales, no una página web dentro de la app.

### Tres formas de crear una app móvil

| Enfoque | Lenguaje | Código para Android e iOS | Rendimiento | Ejemplo |
| --- | --- | --- | --- | --- |
| Nativa | Kotlin (Android), Swift (iOS) | Dos proyectos separados | Máximo | WhatsApp |
| Multiplataforma | JavaScript/TypeScript (React Native), Dart (Flutter) | Un solo proyecto | Cercano al nativo | Instagram, Discord |
| Web / PWA | HTML, CSS, JS | Un sitio web | Limitado al navegador | Versión web de una tienda |

### Conceptos clave

- **React Native**: biblioteca de Meta para crear apps móviles con React. Los componentes `<View>`, `<Text>` e `<Image>` se convierten en vistas nativas de cada sistema.
- **Expo**: plataforma y conjunto de herramientas sobre React Native. Evita configurar Android Studio o Xcode al inicio y ofrece módulos listos (cámara, ubicación, notificaciones).
- **Expo Go**: app gratuita para el celular que ejecuta tu proyecto al escanear un código QR.
- **Expo Router**: navegación basada en archivos; cada archivo dentro de `src/app/` es una pantalla.
- **EAS (Expo Application Services)**: servicio en la nube para compilar el APK/AAB o IPA y publicarlo en las tiendas.
- **Componente, props y estado**: un componente es una función que devuelve interfaz; las props son sus datos de entrada; el estado (`useState`) son datos que cambian y redibujan la pantalla.
- **Nueva Arquitectura**: el motor interno actual de React Native. Desde Expo SDK 55 ya no se puede usar la arquitectura antigua.

**Conceptos de la ampliación**

- **API REST**: un servidor que recibe peticiones HTTP (`GET`, `POST`, `DELETE`) y responde con JSON. La app no guarda los datos importantes: se los pide al servidor.
- **Hash de contraseñas (bcrypt) y JWT**: el servidor nunca guarda la contraseña, solo su *hash*. Al iniciar sesión entrega un **token JWT** firmado que la app envía en cada petición (`Authorization: Bearer <token>`).
- **TensorFlow Lite**: formato de modelos de IA pequeños para ejecutarse en el propio celular, sin internet. Necesita código nativo, así que **no funciona en Expo Go**: requiere un APK (*development* o *preview build*).
- **Turso y Render**: Turso es SQLite en la nube; Render publica servidores Node.js. Los dos tienen plan gratuito.

### Estado actual (noviembre 2026)

La versión más reciente es **Expo SDK 58**, publicada el 15 de octubre de 2026, que incluye React Native 0.88 y soporte para iOS 27. Desde SDK 55, todos los paquetes de Expo usan el mismo número mayor que el SDK (por ejemplo, `expo-camera` ^58.0.0), lo que facilita saber si son compatibles. Expo lanza versiones del SDK unas tres veces al año, así que verifica siempre la versión vigente en la documentación oficial antes de empezar.

## 3. Investigación guiada

Antes de programar, responde estas preguntas con tus propias palabras y cita al menos una fuente oficial por respuesta. Escribe las respuestas en un documento llamado `investigacion.md` dentro de tu proyecto.

### Bloque A: Fundamentos (1 h)

- [ ] ¿Qué problema resuelve el desarrollo multiplataforma para una empresa pequeña o una institución educativa?
- [ ] Compara React Native con Flutter en tres aspectos: lenguaje, comunidad y apps conocidas.
- [ ] ¿Qué diferencia hay entre usar Expo Go y una *development build*? ¿Cuándo necesitas la segunda?

### Bloque B: Componentes y estado (1 h)

- [ ] ¿Qué hacen `View`, `Text`, `Pressable`, `FlatList` e `Image`? Da un ejemplo de uso de cada uno.
- [ ] Explica `useState` y `useEffect` con un ejemplo de contador.
- [ ] ¿Por qué en React Native se usa `StyleSheet` y Flexbox en lugar de CSS tradicional?

### Bloque C: Funciones del dispositivo (1 h)

- [ ] ¿Cómo pide permisos una app para usar la cámara y la ubicación? ¿Qué pasa si el usuario los niega?
- [ ] ¿Qué es AsyncStorage y qué tipo de datos conviene guardar ahí?
- [ ] Lee la página de `expo-camera` y anota los componentes y funciones principales.

### Bloque D: Publicación (1 h)

- [ ] ¿Qué diferencia hay entre un APK y un AAB?
- [ ] ¿Qué requisitos y costos tiene publicar en Google Play y en App Store?
- [ ] ¿Qué son las actualizaciones OTA (*over the air*) con EAS Update?

### Cómo investigar bien

1. Empieza por la documentación oficial (docs.expo.dev y reactnative.dev); es la fuente más actualizada.
2. Revisa la fecha de cada tutorial o video: algo anterior a 2025 puede usar comandos obsoletos.
3. Prueba cada concepto en un proyecto pequeño antes de llevarlo a EcoScan.
4. Si usas un asistente de IA, pídele que te explique el código y verifícalo con la documentación; no copies sin entender.
5. Registra los errores que encuentres y cómo los resolviste: es parte de la evidencia.

## 4. Preparación del entorno

Solo necesitas una computadora (Windows, macOS o Linux), un celular Android o iPhone y la misma red Wi-Fi para ambos.

1. **Instala Node.js LTS** desde nodejs.org (versión 22 o superior). Verifica en la terminal:

```bash
node -v
npm -v
```

2. **Instala Visual Studio Code** y las extensiones *Expo Tools* y *ES7+ React snippets*.
3. **Instala Expo Go** en tu celular desde Play Store o App Store.
4. **Crea una cuenta gratuita** en expo.dev (la usarás para compilar con EAS).
5. **Crea el proyecto** con la plantilla por defecto, que ya incluye Expo Router y TypeScript:

```bash
npx create-expo-app@latest EcoScan
cd EcoScan
npx expo start
```

6. **Abre la app en el celular**: escanea el código QR de la terminal con Expo Go (Android) o con la cámara (iPhone). Verás la pantalla de bienvenida de la plantilla.
7. **Limpia la plantilla** para empezar desde cero (responde `n` si pregunta si quieres conservar el ejemplo en `app-example/`):

```bash
npm run reset-project
```

> **Importante (SDK 58):** la plantilla actual coloca todo el código dentro de **`src/`**: las pantallas van en `src/app/`, y `data/` y `lib/` van en `src/data/` y `src/lib/`. Además trae el alias **`@/`** → `src/`, así que en lugar de `'../../data/residuos'` puedes importar `'@/data/residuos'`. Toda la guía usa ya esta estructura.

> Si `create-expo-app` termina con *"Something went wrong installing JavaScript dependencies"*, fue un corte de red: entra a la carpeta y ejecuta `npm install`.

> Si el QR no conecta, ejecuta `npx expo start --tunnel`. Funciona aunque la computadora y el celular estén en redes distintas, por ejemplo en el laboratorio.

## 5. Proyecto ejemplo: EcoScan

EcoScan ayuda a reciclar correctamente: el usuario fotografía un residuo, elige su tipo, recibe un consejo de reciclaje, gana *eco-puntos* y encuentra en el mapa el punto de reciclaje más cercano.

### El problema que resuelve

Muchas personas quieren reciclar pero no saben en qué contenedor va cada residuo ni dónde llevarlo. EcoScan une la cámara, el GPS y un sistema de puntos para convertir el reciclaje en un hábito medible, aplicable a un barrio, un colegio o un instituto.

### Funcionalidades

| Pantalla | Qué hace | Módulo de Expo |
| --- | --- | --- |
| Escanear | Toma la foto del residuo, permite elegir su tipo y muestra el consejo de reciclaje | `expo-camera`, `expo-haptics` |
| Mapa | Muestra tu ubicación y los puntos de reciclaje cercanos | `expo-location`, `react-native-maps` |
| Historial | Lista los residuos registrados, el total de eco-puntos y el nivel alcanzado | `@react-native-async-storage/async-storage` |

Con la **ampliación** (sección 7) se suman:

| Función | Qué hace | Tecnología |
| --- | --- | --- |
| Acceso | Crear cuenta e iniciar sesión; el progreso queda en el servidor | API propia + `expo-secure-store` |
| Sugerencia con IA | Al tomar la foto, la IA propone el tipo de residuo y el usuario lo confirma | `react-native-fast-tflite`, `expo-image-manipulator` |
| Puntos compartidos | Mantener presionado el mapa para agregar un punto que ven todos | API propia |

### Pantallas de la app

Así se verá EcoScan al terminar la práctica:

&#91;image: Pantallas de EcoScan: cámara, clasificar, resultado, mapa e historial\]

Flujo de uso: el usuario toma la foto (1), elige el tipo de residuo (2), recibe el consejo y sus eco-puntos (3), busca el punto de reciclaje más cercano (4) y revisa su progreso (5).

### Estructura de carpetas

```text
EcoScan/
├── src/
│   ├── app/
│   │   ├── _layout.tsx          # Navegación raíz
│   │   └── (tabs)/
│   │       ├── _layout.tsx      # Barra de pestañas
│   │       ├── index.tsx        # Pantalla Escanear
│   │       ├── mapa.tsx         # Pantalla Mapa
│   │       └── historial.tsx    # Pantalla Historial
│   ├── data/
│   │   ├── residuos.ts          # Tipos de residuo y consejos
│   │   └── puntos.ts            # Puntos de reciclaje
│   └── lib/
│       └── storage.ts           # Guardar y leer el historial
└── app.json                     # Configuración y permisos
```

La ampliación agrega `src/app/acceso.tsx`, `src/components/` (mapa nativo y web, formulario de punto), más archivos en `src/lib/` (API, sesión, IA), el modelo en `assets/modelo/` y la carpeta **`server/`** con la API.

### Arquitectura

&#91;embedded content: Arquitectura de EcoScan · 3 capas\]

Las pantallas nunca hablan directamente con el hardware: piden los datos a `data/` y `lib/`, y estos usan los módulos de Expo. Así puedes cambiar una capa sin romper las demás.

## 6. Desarrollo paso a paso

Sigue los pasos en orden y prueba la app en Expo Go al final de cada uno; si algo falla, corrige antes de avanzar.

### Paso 1. Instalar las dependencias

Usa `npx expo install` (no `npm install`): elige automáticamente la versión compatible con tu SDK.

```bash
npx expo install expo-camera expo-location expo-haptics react-native-maps @react-native-async-storage/async-storage
```

### Paso 2. Configurar permisos en app.json

Agrega los textos que verá el usuario cuando la app pida la cámara y la ubicación. Dentro de `"expo"`, deja la lista `plugins` así:

```json
"plugins": [
  "expo-router",
  ["expo-camera", { "cameraPermission": "EcoScan usa la cámara para fotografiar residuos." }],
  ["expo-location", { "locationWhenInUsePermission": "EcoScan usa tu ubicación para mostrar puntos de reciclaje cercanos." }]
]
```

### Paso 3. Crear los datos: src/data/residuos.ts

Un arreglo de objetos describe cada tipo de residuo. Separar los datos de las pantallas facilita cambiarlos sin tocar la interfaz.

```typescript
export type TipoResiduo = {
  id: string;
  nombre: string;
  emoji: string;
  color: string;
  contenedor: string;
  consejo: string;
  puntos: number;
};

export const RESIDUOS: TipoResiduo[] = [
  { id: 'plastico', nombre: 'Plástico', emoji: '🧴', color: '#F5B700', contenedor: 'Reciclables',
    consejo: 'Enjuaga la botella, aplástala y colócale la tapa.', puntos: 10 },
  { id: 'papel', nombre: 'Papel y cartón', emoji: '📦', color: '#1E88E5', contenedor: 'Reciclables',
    consejo: 'Debe estar limpio y seco. Desarma las cajas.', puntos: 8 },
  { id: 'vidrio', nombre: 'Vidrio', emoji: '🍾', color: '#43A047', contenedor: 'Reciclables',
    consejo: 'Retira las tapas. No mezcles espejos ni focos.', puntos: 12 },
  { id: 'metal', nombre: 'Metal', emoji: '🥫', color: '#78909C', contenedor: 'Reciclables',
    consejo: 'Enjuaga las latas y aplástalas para ahorrar espacio.', puntos: 10 },
  { id: 'organico', nombre: 'Orgánico', emoji: '🍌', color: '#8D6E63', contenedor: 'Orgánicos',
    consejo: 'Úsalo para compost: cáscaras, restos de fruta y hojas.', puntos: 5 },
];
```

> Los colores de los contenedores cambian según el municipio. Investiga la norma NTE INEN 2841 y la ordenanza de tu cantón y ajusta el campo `contenedor`.

### Paso 4. Crear los puntos de reciclaje: src/data/puntos.ts

Las coordenadas de ejemplo están en la ciudad de Esmeraldas. **Reemplázalas** por puntos reales de tu ciudad (es parte de la investigación). La función `distanciaKm` usa la fórmula de Haversine para calcular la distancia entre dos coordenadas.

```typescript
export type Punto = { id: string; nombre: string; acepta: string; lat: number; lng: number };

export const PUNTOS: Punto[] = [
  { id: '1', nombre: 'Punto Verde Malecón', acepta: 'Plástico, vidrio, metal', lat: 0.9650, lng: -79.6530 },
  { id: '2', nombre: 'Centro de acopio Municipal', acepta: 'Papel, cartón, plástico', lat: 0.9590, lng: -79.6560 },
  { id: '3', nombre: 'Ecopunto Instituto', acepta: 'Todos los reciclables', lat: 0.9720, lng: -79.6490 },
];

export function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
```

### Paso 5. Guardar el historial: src/lib/storage.ts

AsyncStorage guarda texto en el teléfono, así que convertimos la lista a JSON para guardarla y la volvemos a objeto al leerla.

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Registro = { id: string; tipoId: string; fotoUri: string; fecha: string; puntos: number };

const CLAVE = 'ecoscan:historial';

export async function leerHistorial(): Promise<Registro[]> {
  const json = await AsyncStorage.getItem(CLAVE);
  return json ? JSON.parse(json) : [];
}

export async function guardarRegistro(registro: Registro) {
  const lista = await leerHistorial();
  await AsyncStorage.setItem(CLAVE, JSON.stringify([registro, ...lista]));
}

export async function borrarHistorial() {
  await AsyncStorage.removeItem(CLAVE);
}

/** Crea el registro con id y fecha actuales y lo guarda. */
export async function registrarResiduo(tipoId: string, fotoUri: string, puntos: number) {
  const ahora = new Date();
  await guardarRegistro({ id: ahora.getTime().toString(), tipoId, fotoUri, fecha: ahora.toISOString(), puntos });
}
```

> **¿Por qué `registrarResiduo` y no crear el registro en la pantalla?** La plantilla activa el *React Compiler*, y `npx expo lint` marca como error llamar `Date.now()` dentro de funciones creadas durante el render (*"Cannot call impure function during render"*). Crear el id y la fecha aquí, en `lib/`, evita el problema.

### Paso 6. Crear la navegación por pestañas

Borra `src/app/index.tsx` (lo creó `reset-project`) y crea la carpeta `src/app/(tabs)/`. Los paréntesis indican un grupo: no aparece en la ruta, solo agrupa las pestañas.

**src/app/\_layout.tsx**

```tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

**src/app/(tabs)/\_layout.tsx**

```tsx
import { Tabs } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';

const VERDE = '#2E7D32';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: VERDE,
        headerStyle: { backgroundColor: VERDE },
        headerTintColor: '#fff',
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Escanear', tabBarIcon: ({ color, size }) => <Ionicons name="camera" size={size} color={color as string} /> }}
      />
      <Tabs.Screen
        name="mapa"
        options={{ title: 'Mapa', tabBarIcon: ({ color, size }) => <Ionicons name="map" size={size} color={color as string} /> }}
      />
      <Tabs.Screen
        name="historial"
        options={{ title: 'Historial', tabBarIcon: ({ color, size }) => <Ionicons name="leaf" size={size} color={color as string} /> }}
      />
    </Tabs>
  );
}
```

> **Dos detalles de SDK 58:** `Tabs` se importa desde `expo-router/js-tabs` (importarlo desde `expo-router` aparece como obsoleto) y `color={color as string}` evita el error de TypeScript *"Type 'ColorValue' is not assignable…"* en los íconos.

### Paso 7. Pantalla Escanear: src/app/(tabs)/index.tsx

Esta pantalla tiene tres estados: cámara abierta, elegir el tipo de residuo y mostrar el resultado. `useCameraPermissions` pide el permiso y `takePictureAsync` toma la foto.

```tsx
import { useRef, useState } from 'react';
import { View, Text, Pressable, Image, StyleSheet, ScrollView } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { RESIDUOS, TipoResiduo } from '@/data/residuos';
import { registrarResiduo } from '@/lib/storage';

export default function Escanear() {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const camara = useRef<CameraView>(null);
  const [foto, setFoto] = useState<string | null>(null);
  const [elegido, setElegido] = useState<TipoResiduo | null>(null);

  if (!permiso) return <View />;

  if (!permiso.granted) {
    return (
      <View style={styles.centro}>
        <Text style={styles.texto}>EcoScan necesita la cámara para fotografiar residuos.</Text>
        <Pressable style={styles.boton} onPress={pedirPermiso}>
          <Text style={styles.botonTexto}>Dar permiso</Text>
        </Pressable>
      </View>
    );
  }

  const tomarFoto = async () => {
    const resultado = await camara.current?.takePictureAsync({ quality: 0.5 });
    if (resultado) setFoto(resultado.uri);
  };

  const clasificar = async (tipo: TipoResiduo) => {
    if (!foto) return;
    setElegido(tipo);
    await registrarResiduo(tipo.id, foto, tipo.puntos);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const reiniciar = () => {
    setFoto(null);
    setElegido(null);
  };

  if (!foto) {
    return (
      <View style={styles.flex}>
        <CameraView ref={camara} style={styles.flex} facing="back" />
        <Pressable style={styles.disparador} onPress={tomarFoto} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Image source={{ uri: foto }} style={styles.foto} />
      {!elegido ? (
        <>
          <Text style={styles.titulo}>¿Qué tipo de residuo es?</Text>
          <View style={styles.rejilla}>
            {RESIDUOS.map((r) => (
              <Pressable key={r.id} style={[styles.opcion, { borderColor: r.color }]} onPress={() => clasificar(r)}>
                <Text style={styles.emoji}>{r.emoji}</Text>
                <Text>{r.nombre}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <View style={[styles.tarjeta, { backgroundColor: elegido.color + '22' }]}>
          <Text style={styles.titulo}>{elegido.emoji} {elegido.nombre}</Text>
          <Text style={styles.texto}>Va en: {elegido.contenedor}</Text>
          <Text style={styles.texto}>{elegido.consejo}</Text>
          <Text style={styles.puntos}>+{elegido.puntos} eco-puntos</Text>
          <Pressable style={styles.boton} onPress={reiniciar}>
            <Text style={styles.botonTexto}>Escanear otro</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  disparador: {
    position: 'absolute', bottom: 40, left: '50%', marginLeft: -38,
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: '#fff', borderWidth: 6, borderColor: '#2E7D32',
  },
  contenido: { padding: 16, gap: 12 },
  foto: { width: '100%', height: 260, borderRadius: 16 },
  titulo: { fontSize: 20, fontWeight: '700' },
  texto: { fontSize: 16, color: '#333', textAlign: 'center' },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  opcion: { width: '47%', padding: 14, borderWidth: 2, borderRadius: 12, alignItems: 'center' },
  emoji: { fontSize: 32 },
  tarjeta: { padding: 16, borderRadius: 16, gap: 8 },
  puntos: { fontSize: 22, fontWeight: '800', color: '#2E7D32' },
  boton: { backgroundColor: '#2E7D32', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
```

### Paso 8. Pantalla Mapa: src/app/(tabs)/mapa.tsx

`useEffect` se ejecuta una vez al abrir la pantalla: pide el permiso, obtiene la ubicación y calcula el punto más cercano.

```tsx
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { PUNTOS, distanciaKm } from '@/data/puntos';

export default function Mapa() {
  const [ubicacion, setUbicacion] = useState<Location.LocationObject | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Sin permiso de ubicación. Actívalo en Ajustes.');
        return;
      }
      setUbicacion(await Location.getCurrentPositionAsync({}));
    })();
  }, []);

  if (error) return <View style={styles.centro}><Text>{error}</Text></View>;
  if (!ubicacion) return <View style={styles.centro}><ActivityIndicator size="large" color="#2E7D32" /></View>;

  const { latitude, longitude } = ubicacion.coords;
  const cercano = PUNTOS
    .map((p) => ({ ...p, km: distanciaKm(latitude, longitude, p.lat, p.lng) }))
    .sort((a, b) => a.km - b.km)[0];

  return (
    <View style={styles.flex}>
      <MapView
        style={styles.flex}
        showsUserLocation
        initialRegion={{ latitude, longitude, latitudeDelta: 0.03, longitudeDelta: 0.03 }}>
        {PUNTOS.map((p) => (
          <Marker key={p.id} coordinate={{ latitude: p.lat, longitude: p.lng }} title={p.nombre} description={p.acepta} pinColor="green" />
        ))}
      </MapView>
      <View style={styles.aviso}>
        <Text style={styles.avisoTitulo}>Más cercano: {cercano.nombre}</Text>
        <Text>{cercano.km.toFixed(1)} km · {cercano.acepta}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  aviso: {
    position: 'absolute', left: 16, right: 16, bottom: 24,
    backgroundColor: '#fff', padding: 14, borderRadius: 14, elevation: 4,
  },
  avisoTitulo: { fontWeight: '700', fontSize: 16, color: '#2E7D32' },
});
```

### Paso 9. Pantalla Historial: src/app/(tabs)/historial.tsx

`useFocusEffect` recarga la lista cada vez que entras a la pestaña; `reduce` suma los puntos y `FlatList` muestra la lista de forma eficiente.

```tsx
import { useCallback, useState } from 'react';
import { View, Text, FlatList, Image, StyleSheet, Pressable } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { leerHistorial, borrarHistorial, Registro } from '@/lib/storage';
import { RESIDUOS } from '@/data/residuos';

const nivel = (p: number) =>
  p >= 200 ? '🌳 Guardián del planeta' : p >= 80 ? '🌿 Reciclador activo' : '🌱 Semilla verde';

export default function Historial() {
  const [lista, setLista] = useState<Registro[]>([]);

  useFocusEffect(
    useCallback(() => {
      leerHistorial().then(setLista);
    }, [])
  );

  const total = lista.reduce((suma, r) => suma + r.puntos, 0);

  const borrar = async () => {
    await borrarHistorial();
    setLista([]);
  };

  return (
    <View style={styles.flex}>
      <View style={styles.resumen}>
        <Text style={styles.total}>{total}</Text>
        <Text style={styles.blanco}>eco-puntos · {nivel(total)}</Text>
      </View>
      <FlatList
        data={lista}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={<Text style={styles.vacio}>Aún no registras residuos.</Text>}
        renderItem={({ item }) => {
          const tipo = RESIDUOS.find((t) => t.id === item.tipoId);
          return (
            <View style={styles.fila}>
              <Image source={{ uri: item.fotoUri }} style={styles.mini} />
              <View style={styles.flex}>
                <Text style={styles.nombre}>{tipo?.emoji} {tipo?.nombre}</Text>
                <Text style={styles.fecha}>{new Date(item.fecha).toLocaleString('es-EC')}</Text>
              </View>
              <Text style={styles.pts}>+{item.puntos}</Text>
            </View>
          );
        }}
      />
      {lista.length > 0 && (
        <Pressable style={styles.borrar} onPress={borrar}>
          <Text style={styles.borrarTexto}>Borrar historial</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  resumen: { backgroundColor: '#2E7D32', padding: 20, alignItems: 'center' },
  total: { fontSize: 44, fontWeight: '800', color: '#fff' },
  blanco: { color: '#fff', fontSize: 16 },
  lista: { padding: 16, gap: 10 },
  vacio: { textAlign: 'center', color: '#777', marginTop: 40 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', padding: 10, borderRadius: 12, elevation: 2 },
  mini: { width: 56, height: 56, borderRadius: 8 },
  nombre: { fontWeight: '700', fontSize: 16 },
  fecha: { color: '#777', fontSize: 12 },
  pts: { fontWeight: '800', color: '#2E7D32', fontSize: 18 },
  borrar: { padding: 16, alignItems: 'center' },
  borrarTexto: { color: '#C62828', fontWeight: '600' },
});
```

### Paso 10. Probar la app completa

1. Ejecuta `npx expo start -c` (la opción `-c` limpia la caché).
2. En **Escanear**, acepta el permiso, toma la foto de una botella y elige *Plástico*: el celular vibra y ves +10 eco-puntos.
3. En **Mapa**, acepta la ubicación y comprueba que aparece el punto más cercano.
4. En **Historial**, verifica que la foto y los puntos se guardaron. Cierra la app y ábrela de nuevo: los datos siguen ahí.

### Errores frecuentes

| Error | Causa | Solución |
| --- | --- | --- |
| "Project is incompatible with this version of Expo Go" | El SDK del proyecto y el de Expo Go no coinciden | Actualiza Expo Go o crea el proyecto con la versión más reciente |
| Pantalla en negro en la cámara | Permiso negado | Activa el permiso en Ajustes del teléfono |
| "Unable to resolve module" | Paquete no instalado o ruta mal escrita | Revisa el `import` y ejecuta `npx expo install <paquete>` |
| El mapa no muestra la ubicación | GPS apagado o emulador sin ubicación | Enciende el GPS o simula la ubicación en el emulador |
| El QR no conecta | Redes distintas o firewall | Usa `npx expo start --tunnel` |
| `expo lint`: *Cannot call impure function during render* | `Date.now()` dentro de una función creada en el render (React Compiler) | Crea id y fecha en `lib/` (ver `registrarResiduo` en el paso 5) |
| En el navegador (`w`): *codegenNativeComponent is not a function* | `react-native-maps` solo funciona en Android e iOS | Separa el mapa en `mapa-puntos.tsx` y `mapa-puntos.web.tsx`: Metro elige el `.web.tsx` en el navegador (ver el repositorio de referencia) |

## 7. Ampliación: cuentas, servidor, IA y puntos compartidos

En esta parte EcoScan deja de guardar todo en el teléfono: los usuarios crean una cuenta, su progreso queda en un **servidor propio** publicado en internet, pueden **agregar puntos de reciclaje** que ven todos, y una **IA dentro del celular** sugiere el tipo de residuo. El código completo está en el [repositorio de referencia](https://github.com/cristiantf/EcoScan); aquí se explican las piezas clave.

```text
 App (Expo)                         server/ (Node.js)                Turso
 ┌───────────────────┐   HTTPS     ┌──────────────────────┐        ┌────────┐
 │ src/lib/api.ts    │ ──JSON────▶ │ Express 5            │ ─SQL─▶ │ SQLite │
 │ token JWT cifrado │ ◀────────── │ /api/auth /registros │        │ en la  │
 │ IA: .tflite local │             │ /api/puntos          │        │ nube   │
 └───────────────────┘             └──────────────────────┘        └────────┘
```

### Paso 11. Crear la API con Node.js y Express

Dentro del proyecto crea la carpeta `server/` con su propio `package.json` (`"type": "module"`) e instala:

```bash
cd server
npm install express@5 bcryptjs jsonwebtoken cors @libsql/client
```

La base de datos usa **`@libsql/client`**: el mismo código trabaja con un archivo SQLite en tu PC (`file:datos/ecoscan.db`) y con **Turso** cuando el servidor está publicado. Tres tablas: `usuarios` (nombre, email único, `password_hash`), `registros` (residuo, puntos, fecha, lo que sugirió la IA) y `puntos` (nombre, qué acepta, lat/lng, `creado_por`).

Las rutas protegidas usan un *middleware* que valida el token:

```javascript
export function requiereSesion(secreto) {
  return (req, _res, next) => {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new ErrorApi(401, 'Inicia sesión para continuar.');
    try {
      req.usuarioId = Number(jwt.verify(token, secreto).sub);
      next();
    } catch {
      throw new ErrorApi(401, 'Tu sesión expiró. Vuelve a iniciar sesión.');
    }
  };
}
```

| Método y ruta | Sesión | Qué hace |
| --- | --- | --- |
| `POST /api/auth/registro` · `POST /api/auth/login` | — | Devuelven `{ token, usuario }` |
| `GET /api/registros` · `POST` · `DELETE` | ✔ | Historial del usuario; **el servidor calcula los eco-puntos** |
| `GET /api/puntos` | — | Todos los puntos de reciclaje |
| `POST /api/puntos` · `DELETE /api/puntos/:id` | ✔ | Crear; borrar solo si eres el creador |

> **Seguridad mínima que no se negocia:** guarda la contraseña con `bcrypt.hash(password, 10)`, nunca en texto; responde lo mismo si el correo no existe o la contraseña es incorrecta; y no confíes en los puntos que envía el cliente.

### Paso 12. Probar la API automáticamente

Node trae su propio *runner* de pruebas. Con `node --test "test/**/*.test.js"` (en Node 25 hay que usar un patrón, no la carpeta) se levanta la app con una base en memoria y se comprueba registro, login, privacidad de los registros y permisos de los puntos. Ejecuta `npm test` antes de cada publicación.

### Paso 13. Conectar la app: sesión y rutas protegidas

1. `src/lib/api.ts` centraliza las peticiones y decide la dirección del servidor: `EXPO_PUBLIC_API_URL` si existe (APK) o la IP de tu PC que Expo Go ya conoce (`Constants.expoConfig.hostUri`), puerto 3000.
2. El token se guarda **cifrado** con `expo-secure-store` (en la web, `localStorage` mediante un archivo `token.web.ts`).
3. Un contexto de React (`src/lib/sesion.tsx`) expone `usuario`, `iniciarSesion`, `registrarse` y `cerrarSesion`.
4. `Stack.Protected` muestra las pestañas solo con sesión y la pantalla `acceso` solo sin sesión:

```tsx
<Stack screenOptions={{ headerShown: false }}>
  <Stack.Protected guard={!!usuario}>
    <Stack.Screen name="(tabs)" />
  </Stack.Protected>
  <Stack.Protected guard={!usuario}>
    <Stack.Screen name="acceso" />
  </Stack.Protected>
</Stack>
```

AsyncStorage no desaparece: guarda una **copia del historial** para mostrarla si no hay conexión.

### Paso 14. Puntos de reciclaje creados por los usuarios

En el mapa nativo, `onLongPress` entrega la coordenada donde el usuario mantuvo el dedo; se abre un formulario (`Modal`) y se envía con `POST /api/puntos`. Los puntos propios se pintan de otro color y se pueden borrar desde su burbuja. En la web se usa un botón «＋ Punto aquí» con la ubicación actual.

```tsx
<MapView onLongPress={(e) => onAgregarEn(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude)}>
```

> `Alert.alert` con botones no funciona en la web: crea `confirmar.ts` (con `Alert`) y `confirmar.web.ts` (con `window.confirm`).

### Paso 15. IA en el celular con TensorFlow Lite

1. Instala `npx expo install react-native-fast-tflite react-native-nitro-modules expo-image-manipulator` y `npm install jpeg-js`.
2. Descarga **MobileNet v1 cuantizado** (TensorFlow, licencia Apache 2.0), guárdalo en `assets/modelo/` y crea `metro.config.js` para que Metro acepte la extensión: `config.resolver.assetExts.push('tflite')`.
3. Prepara la foto: recórtala al centro, redúcela a **224 × 224** con `expo-image-manipulator` y conviértela a bytes RGB con `jpeg-js`.
4. El modelo devuelve 1001 probabilidades (objetos de ImageNet). Una tabla asigna los objetos útiles a tus tipos (*water bottle* → Plástico, *banana* → Orgánico…) y se suman por tipo; si el ganador supera el 15 %, se sugiere. **El usuario siempre confirma.**
5. Carga el módulo **dentro de un `try/catch`**: en Expo Go no existe y, si lo importas arriba del archivo, toda la app se cae.

```typescript
try {
  const { loadTensorflowModel } = require('react-native-fast-tflite');
  return await loadTensorflowModel(require('../../assets/modelo/mobilenet_v1_quant.tflite'), []);
} catch {
  return null; // Expo Go o web: la app funciona sin sugerencias
}
```

> **Limitación honesta:** MobileNet no fue entrenado con residuos; no reconoce pilas ni latas de bebida. Guardar lo que sugirió la IA junto a lo que eligió el usuario permite medir su precisión en Historial. Entrenar un modelo propio (p. ej. con Teachable Machine y el dataset TrashNet) es el siguiente nivel.

### Paso 16. Publicar el servidor gratis (Render + Turso)

El plan gratuito de Render **borra los archivos al reiniciar**, por eso la base va en Turso.

1. **Turso** ([app.turso.tech](https://app.turso.tech)): crea la base `ecoscan` y un token.
2. **Render** ([dashboard.render.com](https://dashboard.render.com)): *New → Blueprint* con tu repositorio. El archivo `render.yaml` define el servicio (`rootDir: server`, `npm ci`, `npm start`, plan gratuito) y genera `JWT_SECRET`; tú pegas `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN`.
3. Comprueba `https://<tu-servicio>.onrender.com/api/salud` → `{"ok":true}` y revisa en los *Logs* que diga `Base de datos: Turso`.

> El servidor gratuito se duerme tras 15 minutos sin uso: la primera petición tarda 30–60 s.

### Errores frecuentes de la ampliación

| Error | Causa | Solución |
| --- | --- | --- |
| La app no conecta con el servidor local | Firewall de Windows o red distinta | Acepta el aviso de Windows para Node.js en redes privadas; misma Wi-Fi |
| `npm test` → *MODULE_NOT_FOUND* | `node --test test/` trata la carpeta como archivo (Node 25) | Usa `node --test "test/**/*.test.js"` |
| Web: *Unable to resolve "../build/server/render"* | Un `blockList` de Metro demasiado amplio bloqueó carpetas internas de Expo | Bloquea solo la ruta absoluta de tu carpeta `server/` |
| La IA nunca sugiere nada | Estás en Expo Go o en la web | Prueba con el APK |
| Se pierden las cuentas al reiniciar el servidor publicado | Base SQLite local en un hosting sin disco persistente | Usa Turso (`TURSO_DATABASE_URL`) |

## 8. Compilar y compartir la app con EAS

Para instalar EcoScan sin Expo Go, genera un APK en la nube con EAS Build; no necesitas Android Studio.

1. Instala la herramienta de EAS e inicia sesión con tu cuenta de expo.dev:

```bash
npm install -g eas-cli
eas login
eas build:configure
```

2. Abre `eas.json` y agrega un perfil que genere APK (instalable directamente en Android):

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    }
  }
}
```

3. Lanza la compilación y espera el enlace de descarga (el plan gratuito usa una cola compartida, puede tardar):

```bash
eas build -p android --profile preview
```

4. Abre el enlace en el celular, descarga el APK e instálalo (acepta "instalar apps de origen desconocido").

> **Mapa en el APK:** en Expo Go el mapa funciona sin configuración, pero en un APK propio Android necesita una **clave de Google Maps** (Google Cloud Console → habilitar *Maps SDK for Android* → crear clave y restringirla al paquete de tu app y a la huella SHA-1 que muestra `eas credentials -p android`). Para **no subir la clave a GitHub**, guárdala como variable *sensitive* de EAS y léela en un `app.config.js`:

```bash
eas env:create --name GOOGLE_MAPS_API_KEY --value TU_CLAVE --environment preview --visibility sensitive
```

```javascript
// app.config.js
module.exports = ({ config }) => ({
  ...config,
  plugins: [...config.plugins, ['react-native-maps', { androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY }]],
});
```

> **Ampliación:** el APK no tiene Expo Go para adivinar la IP del servidor, así que define también `EXPO_PUBLIC_API_URL` con la dirección de Render (`--visibility plaintext`). La IA solo funciona en el APK. Cada compilación gratuita cuenta (15 de Android al mes): prueba antes todo lo posible en Expo Go.

### Para ir más lejos

- **Google Play**: usa `eas build -p android` (genera AAB) y `eas submit`.
- **iPhone**: requiere una cuenta de Apple Developer de pago para instalar fuera de Expo Go.
- **Actualizaciones OTA**: con `eas update` corriges textos o errores de JavaScript sin volver a compilar.

## 9. Actividades autónomas, entregables y rúbrica

El estudiante entrega la investigación, el código de EcoScan con al menos una mejora propia y la evidencia de que la app funciona en un celular.

### Retos de mejora (elige al menos uno)

1. **Puntos reales**: reemplaza los puntos de ejemplo por al menos 5 puntos de reciclaje reales de tu ciudad, verificados en campo.
2. **Nuevo residuo**: agrega *Electrónicos* o *Pilas* con su consejo de manejo como residuo peligroso.
3. **Estadísticas**: en Historial, muestra cuántos residuos registraste de cada tipo.
4. **Metas semanales**: muestra una barra de progreso hacia una meta de 100 eco-puntos por semana.
5. **Modo oscuro**: adapta los colores con `useColorScheme`.
6. **Reto avanzado**: investiga cómo clasificar la foto automáticamente con un modelo de visión por computadora (por ejemplo, TensorFlow Lite o una API de IA) y documenta la propuesta. *(La sección 7 muestra una implementación con TensorFlow Lite.)*

### Retos de la ampliación (opcionales, suman puntos extra)

7. **Cuentas y servidor**: implementa los pasos 11–13 y publica la API (paso 16).
8. **Mapa colaborativo**: permite agregar y borrar puntos propios (paso 14) y carga al menos 5 puntos reales de tu ciudad.
9. **IA propia**: entrena un modelo con fotos de residuos de tu zona, reemplaza MobileNet y compara la precisión que muestra Historial.
10. **Ranking**: agrega `GET /api/ranking` con los usuarios que más eco-puntos tienen esta semana.

### Entregables

- [ ] Documento `investigacion.md` con las 12 respuestas del apartado 3 y sus fuentes.
- [ ] Repositorio en GitHub con el código de EcoScan y un `README.md` con instrucciones de ejecución.
- [ ] Capturas de pantalla de las tres pestañas funcionando en tu celular.
- [ ] Video corto (máximo 3 minutos) mostrando el uso de la app y explicando la mejora implementada.
- [ ] Enlace del APK generado con EAS (opcional, suma puntos extra).
- [ ] Bitácora de errores: qué falló y cómo lo resolviste.
- [ ] *(Ampliación)* Dirección pública de tu API (`.../api/salud` respondiendo) y resultado de `npm test`.

### Rúbrica de evaluación (10 puntos)

| Criterio | Excelente | Satisfactorio | En proceso | Puntos |
| --- | --- | --- | --- | --- |
| Investigación | Respuestas propias, claras y con fuentes oficiales | Respuestas correctas con pocas fuentes | Respuestas copiadas o incompletas | 2 |
| Funcionamiento | Las tres pantallas funcionan sin errores en el celular | Funcionan con errores menores | Alguna pantalla no funciona | 3 |
| Mejora propia | Reto implementado y bien integrado | Reto implementado parcialmente | Sin mejora | 2 |
| Código y orden | Código legible, carpetas ordenadas, README completo | Código funcional con poco orden | Código desordenado, sin README | 1 |
| Presentación | Video claro que explica decisiones técnicas | Video que solo muestra la app | Sin video | 1 |
| Bitácora de errores | Errores documentados con causa y solución | Errores listados sin análisis | Sin bitácora | 1 |

### Autoevaluación

- [ ] Puedo explicar qué hace cada archivo de mi proyecto.
- [ ] Entiendo la diferencia entre props y estado.
- [ ] Sé pedir permisos y qué hacer si el usuario los niega.
- [ ] Puedo crear una pantalla nueva y agregarla a las pestañas sin ayuda.
- [ ] *(Ampliación)* Puedo explicar qué viaja en un token JWT y por qué el servidor no guarda contraseñas.
- [ ] *(Ampliación)* Sé por qué la IA funciona en el APK y no en Expo Go.

## 10. Referencias

- Expo. (2026). *Documentación oficial de Expo*. [docs.expo.dev](https://docs.expo.dev)
- Expo. (2026, 15 de octubre). *Expo SDK 58*. [expo.dev/changelog/sdk-58](https://expo.dev/changelog/sdk-58)
- Expo. (2026). *Historial de versiones del SDK*. [expo.dev/sdk](https://expo.dev/sdk)
- Expo. (2026). *Expo Router: introducción*. [docs.expo.dev/router/introduction](https://docs.expo.dev/router/introduction/)
- Expo. (2026). *Camera (expo-camera)*. [docs.expo.dev/versions/latest/sdk/camera](https://docs.expo.dev/versions/latest/sdk/camera/)
- Expo. (2026). *Location (expo-location)*. [docs.expo.dev/versions/latest/sdk/location](https://docs.expo.dev/versions/latest/sdk/location/)
- Expo. (2026). *EAS Build*. [docs.expo.dev/build/introduction](https://docs.expo.dev/build/introduction/)
- Meta. (2026). *React Native: documentación*. [reactnative.dev](https://reactnative.dev)
- React. (2026). *Aprende React* (en español). [es.react.dev/learn](https://es.react.dev/learn)
- Expo. (2026). *Variables de entorno en EAS*. [docs.expo.dev/eas/environment-variables](https://docs.expo.dev/eas/environment-variables/)
- Expo. (2026). *Rutas protegidas (Stack.Protected)*. [docs.expo.dev/router/advanced/protected](https://docs.expo.dev/router/advanced/protected/)
- OpenJS Foundation. (2026). *Express 5*. [expressjs.com](https://expressjs.com)
- Turso. (2026). *Documentación de Turso y libSQL*. [docs.turso.tech](https://docs.turso.tech)
- Render. (2026). *Blueprints (render.yaml)*. [render.com/docs/blueprint-spec](https://render.com/docs/blueprint-spec)
- Rousavy, M. (2026). *react-native-fast-tflite*. [github.com/mrousavy/react-native-fast-tflite](https://github.com/mrousavy/react-native-fast-tflite)
- TensorFlow. (2026). *Clasificación de imágenes con LiteRT/TensorFlow Lite*. [ai.google.dev/edge/litert](https://ai.google.dev/edge/litert)
- Proyecto de referencia EcoScan. [github.com/cristiantf/EcoScan](https://github.com/cristiantf/EcoScan)
