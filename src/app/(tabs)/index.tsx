import { useRef, useState } from 'react';
import { View, Text, Pressable, Image, StyleSheet, ScrollView, Linking } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { RESIDUOS, TipoResiduo } from '@/data/residuos';
import { registrarResiduo } from '@/lib/storage';

export default function Escanear() {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const camara = useRef<CameraView>(null);
  const [foto, setFoto] = useState<string | null>(null);
  const [elegido, setElegido] = useState<TipoResiduo | null>(null);
  const [guardando, setGuardando] = useState(false);

  if (!permiso) return <View />;

  if (!permiso.granted) {
    return (
      <View style={styles.centro}>
        <Text style={styles.texto}>EcoScan necesita la cámara para fotografiar residuos.</Text>
        {permiso.canAskAgain ? (
          <Pressable style={styles.boton} onPress={pedirPermiso}>
            <Text style={styles.botonTexto}>Dar permiso</Text>
          </Pressable>
        ) : (
          // Si el usuario negó el permiso de forma permanente, solo puede activarlo en Ajustes.
          <Pressable style={styles.boton} onPress={() => Linking.openSettings()}>
            <Text style={styles.botonTexto}>Abrir Ajustes</Text>
          </Pressable>
        )}
      </View>
    );
  }

  const tomarFoto = async () => {
    const resultado = await camara.current?.takePictureAsync({ quality: 0.5 });
    if (resultado) setFoto(resultado.uri);
  };

  const clasificar = async (tipo: TipoResiduo) => {
    if (!foto || guardando) return; // evita registros duplicados por doble toque
    setGuardando(true);
    setElegido(tipo);
    await registrarResiduo(tipo.id, foto, tipo.puntos);
    setGuardando(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const reiniciar = () => {
    setFoto(null);
    setElegido(null);
  };

  if (!foto) {
    return (
      <View style={styles.flex}>
        <CameraView ref={camara} style={styles.flex} facing="back" />
        <Pressable style={styles.disparador} onPress={tomarFoto} accessibilityLabel="Tomar foto" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Image source={{ uri: foto }} style={styles.foto} />
      {!elegido ? (
        <>
          <Text style={styles.titulo}>¿Qué tipo de residuo es?</Text>
          <View style={styles.rejilla}>
            {RESIDUOS.map((r) => (
              <Pressable key={r.id} style={[styles.opcion, { borderColor: r.color }]} onPress={() => clasificar(r)}>
                <Text style={styles.emoji}>{r.emoji}</Text>
                <Text style={styles.opcionTexto}>{r.nombre}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={reiniciar}>
            <Text style={styles.enlace}>Volver a tomar la foto</Text>
          </Pressable>
        </>
      ) : (
        <View style={[styles.tarjeta, { backgroundColor: elegido.color + '22' }]}>
          <Text style={styles.titulo}>{elegido.emoji} {elegido.nombre}</Text>
          {elegido.peligroso && <Text style={styles.alerta}>⚠️ Residuo peligroso</Text>}
          <Text style={styles.texto}>Va en: {elegido.contenedor}</Text>
          <Text style={styles.texto}>{elegido.consejo}</Text>
          <Text style={styles.puntos}>+{elegido.puntos} eco-puntos</Text>
          <Pressable style={styles.boton} onPress={reiniciar}>
            <Text style={styles.botonTexto}>Escanear otro</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  disparador: {
    position: 'absolute', bottom: 40, left: '50%', marginLeft: -38,
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: '#fff', borderWidth: 6, borderColor: '#2E7D32',
  },
  contenido: { padding: 16, gap: 12 },
  foto: { width: '100%', height: 260, borderRadius: 16 },
  titulo: { fontSize: 20, fontWeight: '700' },
  texto: { fontSize: 16, color: '#333', textAlign: 'center' },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  opcion: { width: '47%', padding: 14, borderWidth: 2, borderRadius: 12, alignItems: 'center' },
  opcionTexto: { textAlign: 'center' },
  emoji: { fontSize: 32 },
  enlace: { color: '#2E7D32', textAlign: 'center', padding: 8, fontWeight: '600' },
  tarjeta: { padding: 16, borderRadius: 16, gap: 8 },
  alerta: { color: '#C62828', fontWeight: '700', fontSize: 16 },
  puntos: { fontSize: 22, fontWeight: '800', color: '#2E7D32' },
  boton: { backgroundColor: '#2E7D32', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
