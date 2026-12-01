// Extiende app.json con valores que NO deben subirse al repositorio.
// GOOGLE_MAPS_API_KEY se guarda como variable de entorno "sensitive" en EAS
// (eas env:create) y se inyecta solo al compilar. Sin ella, el mapa funciona
// igual en Expo Go, pero en el APK se vería en blanco.
module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    ['react-native-maps', { androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY }],
  ],
});
