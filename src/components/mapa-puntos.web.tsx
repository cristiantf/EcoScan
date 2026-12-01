// Versión web: react-native-maps no funciona en el navegador, así que se muestra
// un mapa embebido de OpenStreetMap centrado en el punto más cercano y la lista
// de puntos ordenada por distancia, con enlace para abrir la ruta.
import { View, Text, StyleSheet, ScrollView, Pressable, Linking } from 'react-native';
import type { MapaPuntosProps } from './mapa-puntos';

export default function MapaPuntos({ latitude, longitude, puntos }: MapaPuntosProps) {
  const cercano = puntos[0];

  // Recuadro que incluye al usuario y a todos los puntos, con un pequeño margen.
  const lats = [latitude, ...puntos.map((p) => p.lat)];
  const lngs = [longitude, ...puntos.map((p) => p.lng)];
  const m = 0.005;
  const bbox = [Math.min(...lngs) - m, Math.min(...lats) - m, Math.max(...lngs) + m, Math.max(...lats) + m].join(',');
  const marcador = cercano ? `&marker=${cercano.lat},${cercano.lng}` : '';
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik${marcador}`;

  const comoLlegar = (lat: number, lng: number) =>
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${lat},${lng}`);

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <View style={styles.mapa}>
        <iframe title="Mapa de puntos de reciclaje" src={src} style={{ border: 0, width: '100%', height: '100%' }} />
      </View>
      {puntos.map((p, i) => (
        <Pressable key={p.id} style={[styles.fila, i === 0 && styles.filaCercana]} onPress={() => comoLlegar(p.lat, p.lng)}>
          <View style={styles.flex}>
            <Text style={styles.nombre}>{i === 0 ? '📍 Más cercano: ' : ''}{p.nombre}</Text>
            <Text style={styles.detalle}>{p.acepta}</Text>
          </View>
          <Text style={styles.km}>{p.km.toFixed(1)} km</Text>
        </Pressable>
      ))}
      <Text style={styles.nota}>Toca un punto para ver cómo llegar.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  contenido: { padding: 16, gap: 10 },
  mapa: { height: 320, borderRadius: 14, overflow: 'hidden', backgroundColor: '#E8F5E9' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0' },
  filaCercana: { borderColor: '#2E7D32', borderWidth: 2 },
  nombre: { fontWeight: '700', fontSize: 16, color: '#2E7D32' },
  detalle: { color: '#555' },
  km: { fontWeight: '800', fontSize: 16 },
  nota: { textAlign: 'center', color: '#777', fontSize: 12 },
});
