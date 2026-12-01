// Versión Android/iOS: mapa nativo con react-native-maps.
// Mantén presionado el mapa para agregar un punto; toca la burbuja de tu punto para borrarlo.
import { View, Text, StyleSheet, Alert } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import type { Punto } from '@/data/puntos';

export type PuntoConDistancia = Punto & { km: number };

export type MapaPuntosProps = {
  latitude: number;
  longitude: number;
  /** Puntos ordenados del más cercano al más lejano. */
  puntos: PuntoConDistancia[];
  usuarioId: number | null;
  onAgregarEn: (lat: number, lng: number) => void;
  onBorrar: (punto: Punto) => Promise<void>;
};

export default function MapaPuntos({ latitude, longitude, puntos, usuarioId, onAgregarEn, onBorrar }: MapaPuntosProps) {
  const cercano = puntos[0];

  const alTocarBurbuja = (p: Punto) => {
    if (p.creadoPor !== usuarioId) return;
    Alert.alert('Borrar punto', `¿Borrar "${p.nombre}"? Nadie más lo verá.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: () => onBorrar(p).catch((e) => Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo borrar.')),
      },
    ]);
  };

  return (
    <View style={styles.flex}>
      <MapView
        style={styles.flex}
        showsUserLocation
        initialRegion={{ latitude, longitude, latitudeDelta: 0.03, longitudeDelta: 0.03 }}
        onLongPress={(e) => onAgregarEn(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude)}>
        {puntos.map((p) => {
          const esMio = p.creadoPor !== null && p.creadoPor === usuarioId;
          const autor = p.creadorNombre ? ` · por ${p.creadorNombre}` : '';
          return (
            <Marker
              key={p.id}
              coordinate={{ latitude: p.lat, longitude: p.lng }}
              title={p.nombre}
              description={`${p.acepta}${autor}${esMio ? ' · Toca para borrar' : ''}`}
              pinColor={esMio ? 'blue' : 'green'}
              onCalloutPress={() => alTocarBurbuja(p)}
            />
          );
        })}
      </MapView>
      <View style={styles.aviso}>
        {cercano ? (
          <>
            <Text style={styles.avisoTitulo}>Más cercano: {cercano.nombre}</Text>
            <Text>{cercano.km.toFixed(1)} km · {cercano.acepta}</Text>
          </>
        ) : (
          <Text>Aún no hay puntos de reciclaje.</Text>
        )}
        <Text style={styles.ayuda}>Mantén presionado el mapa para agregar un punto. 🔵 = tus puntos</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  aviso: {
    position: 'absolute', left: 16, right: 16, bottom: 24,
    backgroundColor: '#fff', padding: 14, borderRadius: 14, elevation: 4, gap: 2,
  },
  avisoTitulo: { fontWeight: '700', fontSize: 16, color: '#2E7D32' },
  ayuda: { color: '#777', fontSize: 12, marginTop: 4 },
});
