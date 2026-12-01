// Ventana para crear un punto de reciclaje en unas coordenadas.
import { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';

type Props = {
  coordenadas: { lat: number; lng: number } | null;
  onCancelar: () => void;
  onGuardar: (datos: { nombre: string; acepta: string }) => Promise<void>;
};

export default function FormularioPunto({ coordenadas, onCancelar, onGuardar }: Props) {
  const [nombre, setNombre] = useState('');
  const [acepta, setAcepta] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cerrar = () => {
    setNombre('');
    setAcepta('');
    setError('');
    onCancelar();
  };

  const guardar = async () => {
    setGuardando(true);
    setError('');
    try {
      await onGuardar({ nombre: nombre.trim(), acepta: acepta.trim() });
      setNombre('');
      setAcepta('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal visible={!!coordenadas} transparent animationType="fade" onRequestClose={cerrar}>
      <View style={styles.fondo}>
        <View style={styles.caja}>
          <Text style={styles.titulo}>Nuevo punto de reciclaje</Text>
          {coordenadas && (
            <Text style={styles.coords}>📍 {coordenadas.lat.toFixed(5)}, {coordenadas.lng.toFixed(5)}</Text>
          )}
          <TextInput style={styles.campo} placeholder="Nombre (p. ej. Tienda Don Pepe)" value={nombre} onChangeText={setNombre} maxLength={80} />
          <TextInput style={styles.campo} placeholder="¿Qué acepta? (p. ej. Plástico, pilas)" value={acepta} onChangeText={setAcepta} maxLength={120} />
          <Text style={styles.nota}>Todos los usuarios de EcoScan verán este punto.</Text>
          {!!error && <Text style={styles.error}>{error}</Text>}
          <View style={styles.botones}>
            <Pressable style={[styles.boton, styles.secundario]} onPress={cerrar} disabled={guardando}>
              <Text style={styles.textoSecundario}>Cancelar</Text>
            </Pressable>
            <Pressable style={styles.boton} onPress={guardar} disabled={guardando}>
              {guardando ? <ActivityIndicator color="#fff" /> : <Text style={styles.textoBoton}>Guardar</Text>}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#0007', justifyContent: 'center', padding: 24 },
  caja: { backgroundColor: '#fff', borderRadius: 16, padding: 20, gap: 10, maxWidth: 440, width: '100%', alignSelf: 'center' },
  titulo: { fontSize: 18, fontWeight: '800', color: '#2E7D32' },
  coords: { color: '#666' },
  campo: { borderWidth: 1, borderColor: '#C8E6C9', borderRadius: 10, padding: 12, fontSize: 16 },
  nota: { color: '#777', fontSize: 12 },
  error: { color: '#C62828' },
  botones: { flexDirection: 'row', gap: 10, marginTop: 4 },
  boton: { flex: 1, backgroundColor: '#2E7D32', padding: 13, borderRadius: 10, alignItems: 'center' },
  secundario: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#2E7D32' },
  textoBoton: { color: '#fff', fontWeight: '700' },
  textoSecundario: { color: '#2E7D32', fontWeight: '700' },
});
