# Investigación guiada – EcoScan

> **Borrador base.** La rúbrica pide respuestas *con tus propias palabras*: revisa cada respuesta, compárala con la fuente citada y reescríbela antes de entregar.

## Bloque A: Fundamentos

### 1. ¿Qué problema resuelve el desarrollo multiplataforma para una empresa pequeña o una institución educativa?

Con desarrollo nativo se necesitan dos proyectos (Kotlin para Android y Swift para iOS), normalmente con dos equipos. Una empresa pequeña o un instituto rara vez tiene ese presupuesto. Con un enfoque multiplataforma se escribe **un solo código** que funciona en ambos sistemas, lo que reduce costos, tiempo de desarrollo y mantenimiento: una corrección se hace una sola vez. Además, con React Native se aprovechan conocimientos de JavaScript y React que ya se usan en la web.

Fuente: React Native – *Introduction*. https://reactnative.dev/docs/getting-started

### 2. Compara React Native con Flutter (lenguaje, comunidad y apps conocidas)

| Aspecto | React Native | Flutter |
| --- | --- | --- |
| Lenguaje | JavaScript / TypeScript con React | Dart |
| Cómo dibuja la interfaz | Usa componentes nativos reales de cada sistema | Dibuja sus propios widgets con su motor gráfico |
| Comunidad | Creado por Meta; enorme ecosistema npm y comunidad web/React | Creado por Google; comunidad grande y paquetes en pub.dev |
| Apps conocidas | Instagram, Facebook, Discord, Shopify | Google Pay, BMW, eBay Motors |

Fuentes: https://reactnative.dev/showcase · https://flutter.dev/showcase

### 3. ¿Qué diferencia hay entre Expo Go y una *development build*? ¿Cuándo necesitas la segunda?

**Expo Go** es una app ya compilada que trae un conjunto fijo de módulos nativos (cámara, ubicación, mapas, etc.); solo carga tu JavaScript, por eso sirve para aprender y prototipar rápido. Una **development build** es *tu propia* app de desarrollo compilada con los módulos nativos que tú elijas. Se necesita cuando usas una librería con código nativo que Expo Go no incluye, cuando cambias configuración nativa (íconos, nombre del paquete, claves como la de Google Maps) o cuando preparas la app para publicarla.

Fuente: Expo – *Expo Go vs development builds*. https://docs.expo.dev/develop/development-builds/introduction/

## Bloque B: Componentes y estado

### 4. ¿Qué hacen `View`, `Text`, `Pressable`, `FlatList` e `Image`?

| Componente | Función | Ejemplo en EcoScan |
| --- | --- | --- |
| `View` | Contenedor para organizar con Flexbox (como un `div`) | `<View style={styles.tarjeta}>…</View>` |
| `Text` | Muestra texto; todo texto debe ir dentro de él | `<Text>+10 eco-puntos</Text>` |
| `Pressable` | Detecta toques y ejecuta una acción | `<Pressable onPress={reiniciar}>…</Pressable>` |
| `FlatList` | Lista eficiente: solo dibuja los elementos visibles | Lista del historial |
| `Image` | Muestra una imagen local o por URI | `<Image source={{ uri: foto }} />` |

Fuente: React Native – *Core Components*. https://reactnative.dev/docs/components-and-apis

### 5. Explica `useState` y `useEffect` con un ejemplo de contador

`useState` guarda un dato que cambia; al actualizarlo, React vuelve a dibujar el componente. `useEffect` ejecuta código *después* de dibujar (efectos secundarios: pedir datos, temporizadores, permisos). El arreglo de dependencias indica cuándo se repite.

```tsx
import { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';

export function Contador() {
  const [cuenta, setCuenta] = useState(0);

  useEffect(() => {
    console.log('La cuenta cambió a', cuenta); // se ejecuta cada vez que cambia `cuenta`
  }, [cuenta]);

  return (
    <Pressable onPress={() => setCuenta(cuenta + 1)}>
      <Text>Tocaste {cuenta} veces</Text>
    </Pressable>
  );
}
```

Fuentes: https://es.react.dev/reference/react/useState · https://es.react.dev/reference/react/useEffect

### 6. ¿Por qué se usa `StyleSheet` y Flexbox en lugar de CSS tradicional?

En React Native no hay navegador ni DOM: los componentes se convierten en vistas nativas, así que no existen archivos `.css` ni selectores. Los estilos son objetos JavaScript con nombres en camelCase (`backgroundColor`). `StyleSheet.create` los organiza y valida. Flexbox es el sistema de diseño porque se adapta a pantallas de distintos tamaños; en React Native `flexDirection` es `column` por defecto.

Fuentes: https://reactnative.dev/docs/style · https://reactnative.dev/docs/flexbox

## Bloque C: Funciones del dispositivo

### 7. ¿Cómo pide permisos una app para la cámara y la ubicación? ¿Qué pasa si el usuario los niega?

1. Se declara el texto del permiso en `app.json` (plugins `expo-camera` y `expo-location`); es el mensaje que ve el usuario.
2. En el código se pide en tiempo de ejecución: `useCameraPermissions()` para la cámara y `Location.requestForegroundPermissionsAsync()` para la ubicación.
3. Si el usuario lo niega, la función no está disponible: la app debe explicar por qué lo necesita y ofrecer pedirlo otra vez. Si se negó de forma permanente (`canAskAgain === false`) solo puede activarse desde Ajustes, por eso EcoScan muestra el botón **Abrir Ajustes** (`Linking.openSettings()`).

Fuente: Expo – *Permissions*. https://docs.expo.dev/guides/permissions/

### 8. ¿Qué es AsyncStorage y qué tipo de datos conviene guardar ahí?

Es un almacenamiento local **clave-valor**, asíncrono y persistente, que solo guarda texto (por eso se usa `JSON.stringify` / `JSON.parse`). Conviene para datos pequeños y no sensibles: preferencias, historial corto, caché. **No** sirve para contraseñas o tokens (no está cifrado; para eso está `expo-secure-store`) ni para grandes volúmenes o consultas complejas (para eso, `expo-sqlite`).

Fuente: https://docs.expo.dev/versions/latest/sdk/async-storage/

### 9. Componentes y funciones principales de `expo-camera`

- `CameraView`: componente que muestra la vista previa de la cámara (props `facing`, `flash`, `zoom`, `barcodeScannerSettings`…).
- `useCameraPermissions()`: hook que devuelve `[permiso, pedirPermiso]`.
- `takePictureAsync(opciones)`: método de la referencia de `CameraView` que toma una foto y devuelve `{ uri, width, height }`; `quality` va de 0 a 1.
- `recordAsync()` / `stopRecording()`: graban video.
- `onBarcodeScanned`: lee códigos QR y de barras.

Fuente: https://docs.expo.dev/versions/latest/sdk/camera/

## Bloque D: Publicación

### 10. ¿Qué diferencia hay entre un APK y un AAB?

El **APK** es el instalador que se puede copiar e instalar directo en un teléfono Android (útil para pruebas y para compartir). El **AAB** (*Android App Bundle*) es el formato de publicación que exige Google Play: Google genera a partir de él APKs optimizados para cada dispositivo, por lo que la descarga es más liviana; no se instala directamente.

Fuentes: https://developer.android.com/guide/app-bundle · https://docs.expo.dev/build-reference/apk/

### 11. ¿Qué requisitos y costos tiene publicar en Google Play y en App Store?

| | Google Play | App Store |
| --- | --- | --- |
| Cuenta | Google Play Console | Apple Developer Program |
| Costo | Pago único de 25 USD | 99 USD por año |
| Formato | AAB firmado | IPA compilado (EAS lo hace en la nube, sin Mac) |
| Requisitos | Ficha de la tienda, política de privacidad, clasificación de contenido, verificación de identidad; las cuentas personales nuevas deben hacer una prueba cerrada con testers antes de publicar | Revisión manual de Apple, política de privacidad, capturas, cumplir las *App Review Guidelines* |

Fuentes: https://support.google.com/googleplay/android-developer/answer/6112435 · https://developer.apple.com/support/enrollment/ · https://docs.expo.dev/submit/introduction/

### 12. ¿Qué son las actualizaciones OTA con EAS Update?

OTA (*over the air*) significa enviar una nueva versión del **código JavaScript y recursos** (textos, imágenes, lógica) directamente a las apps ya instaladas, sin volver a compilar ni pasar por la revisión de la tienda. Se publica con `eas update`. No sirve para cambios nativos (nuevos módulos nativos, permisos, versión del SDK): esos requieren una compilación nueva.

Fuente: https://docs.expo.dev/eas-update/introduction/

## Reto avanzado (propuesta): clasificación automática de la foto

Opciones investigadas para que EcoScan sugiera el tipo de residuo:

1. **Modelo en el dispositivo** (TensorFlow Lite / LiteRT con un modelo de clasificación de imágenes entrenado con fotos de residuos, p. ej. el dataset *TrashNet*): funciona sin internet y protege la privacidad, pero requiere una *development build* porque usa código nativo.
2. **API de IA en la nube** (un modelo de visión al que se envía la foto): más preciso y fácil de integrar con `fetch`, pero necesita internet, tiene costo por uso y la clave de API debe quedar en un servidor propio, nunca dentro de la app.

En ambos casos la app mostraría la sugerencia y el usuario confirmaría el tipo, para no dar consejos incorrectos.
