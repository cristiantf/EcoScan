// Versión Android/iOS: mapa nativo con react-native-maps.
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import type { Punto } from '@/data/puntos';

export type PuntoConDistancia = Punto & { km: number };

export type MapaPuntosProps = {
  latitude: number;
  longitude: number;
  /** Puntos ordenados del más cercano al más lejano. */
  puntos: PuntoConDistancia[];
};

export default function MapaPuntos({ latitude, longitude, puntos }: MapaPuntosProps) {
  const cercano = puntos[0];
  return (
    <View style={styles.flex}>
      <MapView
        style={styles.flex}
        showsUserLocation
        initialRegion={{ latitude, longitude, latitudeDelta: 0.03, longitudeDelta: 0.03 }}>
        {puntos.map((p) => (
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
  aviso: {
    position: 'absolute', left: 16, right: 16, bottom: 24,
    backgroundColor: '#fff', padding: 14, borderRadius: 14, elevation: 4,
  },
  avisoTitulo: { fontWeight: '700', fontSize: 16, color: '#2E7D32' },
});
