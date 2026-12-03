# Bitácora de errores – EcoScan

| # | Qué falló | Causa | Cómo se resolvió |
| --- | --- | --- | --- |
| 1 | `npx create-expo-app@latest EcoScan` creó el proyecto pero terminó con *"Something went wrong installing JavaScript dependencies"* (`npm error network`) | Corte momentáneo de red al descargar paquetes de npm | Entrar a la carpeta y ejecutar `npm install` de nuevo; terminó sin errores |
| 2 | La guía usa `app/`, pero el proyecto nuevo tiene `src/app/` | La plantilla de SDK 58 cambió y ahora coloca todo el código en `src/` | Se crearon `src/app/(tabs)`, `src/data` y `src/lib`, y se usaron imports con el alias `@/` (definido en `tsconfig.json`) |
| 3 | `Tabs` de `expo-router` aparece como obsoleto (`@deprecated`) | En SDK 58 las pestañas JavaScript se movieron a su propio punto de entrada | Importar `Tabs` desde `expo-router/js-tabs` |
| 4 | `tsc`: *Type 'ColorValue' is not assignable to type 'string \| NativeColorValue \| undefined'* en `tabBarIcon` | El `color` que entrega la barra de pestañas puede ser `null` según sus tipos, e `Ionicons` no lo acepta | Convertir el valor: `color={color as string}` |
| 5 | `expo lint`: *Cannot call impure function during render* (`Date.now`) en la pantalla Escanear | El React Compiler (activado en `app.json`) no permite llamar funciones impuras dentro de funciones creadas en el render | Se movió la creación del id y la fecha a `registrarResiduo()` en `src/lib/storage.ts` |
| 6 | Al abrir la app en el navegador (`w`): *SSR streaming render error: codegenNativeComponent is not a function* | `react-native-maps` solo funciona en Android e iOS; en la web no existe la función nativa que importa, y como Expo Router carga todas las pantallas, se cae toda la app | El mapa se separó en `src/components/mapa-puntos.tsx` (nativo) y `mapa-puntos.web.tsx` (OpenStreetMap + lista de puntos). Metro elige el archivo `.web.tsx` automáticamente en el navegador |
| 7 | APK con el mapa en blanco | Fuera de Expo Go, Android necesita una clave de Google Maps | Se creó la clave en Google Cloud, se guardó como variable *sensitive* en EAS y se lee en `app.config.js` para no subirla a GitHub |
| 8 | `npm test` del servidor fallaba con *MODULE_NOT_FOUND* | En Node 25, `node --test test/` interpreta `test/` como un archivo, no como carpeta | Usar un patrón: `node --test "test/**/*.test.js"` |
| 9 | Al importar `react-native-fast-tflite` en Expo Go la app se caería | El módulo crea objetos nativos (Nitro) al importarse, y Expo Go no los incluye | Se carga con `require()` dentro de un `try/catch` en `clasificador.ts`: en Expo Go la IA queda desactivada y el resto funciona |
| 10 | Web: *Unable to resolve "../build/server/render"* (todas las páginas con error 500) | En `metro.config.js` el `blockList` `/[\\/]server[\\/]/` para ignorar la carpeta del servidor también bloqueaba una carpeta interna de Expo llamada `build/server` | Bloquear solo la ruta absoluta de la carpeta `server/` del proyecto |
| 11 | `Alert.alert` con botones no hace nada en la web | React Native Web no implementa diálogos con botones | Función `confirmar()` con versión `.web.ts` que usa `window.confirm` |
| 12 | `expo-doctor`: *Untested on New Architecture: react-native-fast-tflite* | Aviso del directorio de React Native; la v3 usa Nitro Modules, que funcionan solo con la Nueva Arquitectura | Se deja el aviso visible y se verifica probando la IA en el APK |

## Errores frecuentes de la guía (referencia)

| Error | Causa | Solución |
| --- | --- | --- |
| "Project is incompatible with this version of Expo Go" | El SDK del proyecto y el de Expo Go no coinciden | Actualizar Expo Go |
| Pantalla en negro en la cámara | Permiso negado | Activar el permiso en Ajustes (la app muestra el botón *Abrir Ajustes*) |
| "Unable to resolve module" | Paquete no instalado o ruta mal escrita | Revisar el `import` y ejecutar `npx expo install <paquete>` |
| El mapa no muestra la ubicación | GPS apagado o emulador sin ubicación | Encender el GPS o simular la ubicación |
| El QR no conecta | Redes distintas o firewall | `npx expo start --tunnel` |

> Agrega aquí los errores que encuentres al probar en tu celular.

## 13. El APK se cierra al abrir: `Failed to create an instance of class androidx.work.impl.WorkDatabase`

- **Síntoma:** al instalar el APK de *preview*, Android muestra `RuntimeException: Unable to get provider androidx.startup.InitializationProvider ... WorkDatabase` y la app se cierra.
- **Causa:** en SDK 58 la compilación *release* pasa por **R8** (`minifyReleaseWithR8`), que elimina la clase `WorkDatabase_Impl` de WorkManager (la usa `react-native-maps`). Room no la encuentra al arrancar.
- **Solución:** en `app.json`, plugin `expo-build-properties`: `enableMinifyInReleaseBuilds: false` (y reglas `-keep` de respaldo en `extraProguardRules`). Se recompila el APK.
- **Aprendizaje:** probar siempre el APK de *release* en un celular real; Expo Go y el modo desarrollo no aplican R8.
