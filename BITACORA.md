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

## Errores frecuentes de la guía (referencia)

| Error | Causa | Solución |
| --- | --- | --- |
| "Project is incompatible with this version of Expo Go" | El SDK del proyecto y el de Expo Go no coinciden | Actualizar Expo Go |
| Pantalla en negro en la cámara | Permiso negado | Activar el permiso en Ajustes (la app muestra el botón *Abrir Ajustes*) |
| "Unable to resolve module" | Paquete no instalado o ruta mal escrita | Revisar el `import` y ejecutar `npx expo install <paquete>` |
| El mapa no muestra la ubicación | GPS apagado o emulador sin ubicación | Encender el GPS o simular la ubicación |
| El QR no conecta | Redes distintas o firewall | `npx expo start --tunnel` |

> Agrega aquí los errores que encuentres al probar en tu celular.
