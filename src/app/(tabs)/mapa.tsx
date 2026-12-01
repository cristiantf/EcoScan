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
      {cercano && (
        <View style={styles.aviso}>
          <Text style={styles.avisoTitulo}>Más cercano: {cercano.nombre}</Text>
          <Text>{cercano.km.toFixed(1)} km · {cercano.acepta}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  texto: { fontSize: 16, textAlign: 'center' },
  aviso: {
    position: 'absolute', left: 16, right: 16, bottom: 24,
    backgroundColor: '#fff', padding: 14, borderRadius: 14, elevation: 4,
  },
  avisoTitulo: { fontWeight: '700', fontSize: 16, color: '#2E7D32' },
});
