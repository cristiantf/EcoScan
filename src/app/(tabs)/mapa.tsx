import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import { PUNTOS, distanciaKm } from '@/data/puntos';
// Metro elige mapa-puntos.web.tsx en la web y mapa-puntos.tsx en Android/iOS,
// porque react-native-maps no funciona en el navegador.
import MapaPuntos from '@/components/mapa-puntos';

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
      try {
        setUbicacion(await Location.getCurrentPositionAsync({}));
      } catch {
        setError('No se pudo obtener tu ubicación. Revisa que el GPS esté encendido.');
      }
    })();
  }, []);

  if (error) return <View style={styles.centro}><Text style={styles.texto}>{error}</Text></View>;
  if (!ubicacion) return <View style={styles.centro}><ActivityIndicator size="large" color="#2E7D32" /></View>;

  const { latitude, longitude } = ubicacion.coords;
  const ordenados = PUNTOS
    .map((p) => ({ ...p, km: distanciaKm(latitude, longitude, p.lat, p.lng) }))
    .sort((a, b) => a.km - b.km);

  return <MapaPuntos latitude={latitude} longitude={longitude} puntos={ordenados} />;
}

const styles = StyleSheet.create({
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  texto: { fontSize: 16, textAlign: 'center' },
});
