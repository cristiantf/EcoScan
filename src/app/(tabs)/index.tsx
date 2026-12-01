import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Image, StyleSheet, ScrollView, Linking, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { RESIDUOS, TipoResiduo, buscarResiduo } from '@/data/residuos';
import { registrarResiduo } from '@/lib/storage';
import { clasificarFoto, iaDisponible, type Sugerencia } from '@/lib/clasificador';

export default function Escanear() {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const camara = useRef<CameraView>(null);
  const [foto, setFoto] = useState<string | null>(null);
  const [elegido, setElegido] = useState<TipoResiduo | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [hayIa, setHayIa] = useState<boolean | null>(null);
  const [analizando, setAnalizando] = useState(false);
  const [sugerencia, setSugerencia] = useState<Sugerencia | null>(null);

  // Carga el modelo una sola vez al abrir la pantalla (en Expo Go devuelve false).
  useEffect(() => {
    iaDisponible().then(setHayIa);
  }, []);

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
    if (!resultado) return;
    setFoto(resultado.uri);
    if (!hayIa) return;
    setAnalizando(true);
    try {
      setSugerencia(await clasificarFoto(resultado.uri));
    } catch (e) {
      console.log('Error al clasificar:', e);
      setSugerencia(null);
    } finally {
      setAnalizando(false);
    }
  };

  const clasificar = async (tipo: TipoResiduo) => {
    if (!foto || guardando) return; // evita registros duplicados por doble toque
    setGuardando(true);
    setError('');
    try {
      await registrarResiduo({
        tipoId: tipo.id,
        fotoUri: foto,
        iaTipoId: sugerencia?.tipoId ?? null,
        iaConfianza: sugerencia?.confianza ?? null,
      });
      setElegido(tipo);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  const reiniciar = () => {
    setFoto(null);
    setElegido(null);
    setSugerencia(null);
    setError('');
  };

  if (!foto) {
    return (
      <View style={styles.flex}>
        <CameraView ref={camara} style={styles.flex} facing="back" />
        {hayIa === false && (
          <View style={styles.avisoIa}>
            <Text style={styles.avisoIaTexto}>La sugerencia con IA solo funciona en el APK (no en Expo Go ni en la web).</Text>
          </View>
        )}
        <Pressable style={styles.disparador} onPress={tomarFoto} accessibilityLabel="Tomar foto" />
      </View>
    );
  }

  const tipoSugerido = sugerencia ? buscarResiduo(sugerencia.tipoId) : undefined;
  // La opción sugerida por la IA aparece primero.
  const opciones = tipoSugerido ? [tipoSugerido, ...RESIDUOS.filter((r) => r.id !== tipoSugerido.id)] : RESIDUOS;

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Image source={{ uri: foto }} style={styles.foto} />
      {!elegido ? (
        <>
          {analizando && (
            <View style={styles.fila}>
              <ActivityIndicator color="#2E7D32" />
              <Text style={styles.textoIa}>La IA está analizando la foto…</Text>
            </View>
          )}
          {!analizando && hayIa && tipoSugerido && sugerencia && (
            <View style={[styles.sugerencia, { borderColor: tipoSugerido.color }]}>
              <Text style={styles.textoIa}>
                🤖 La IA sugiere: <Text style={styles.negrita}>{tipoSugerido.emoji} {tipoSugerido.nombre}</Text>{' '}
                ({Math.round(sugerencia.confianza * 100)} %)
              </Text>
              <Text style={styles.detalleIa}>Detectó: {sugerencia.etiqueta}. Confírmalo o elige otro tipo.</Text>
            </View>
          )}
          {!analizando && hayIa && !sugerencia && (
            <Text style={styles.detalleIa}>🤖 La IA no está segura. Elige el tipo tú mismo.</Text>
          )}

          <Text style={styles.titulo}>¿Qué tipo de residuo es?</Text>
          <View style={styles.rejilla}>
            {opciones.map((r) => {
              const esSugerido = r.id === tipoSugerido?.id;
              return (
                <Pressable
                  key={r.id}
                  style={[styles.opcion, { borderColor: r.color }, esSugerido && { backgroundColor: r.color + '33', borderWidth: 3 }]}
                  onPress={() => clasificar(r)}
                  disabled={guardando}>
                  <Text style={styles.emoji}>{r.emoji}</Text>
                  <Text style={styles.opcionTexto}>{r.nombre}</Text>
                  {esSugerido && <Text style={styles.etiquetaIa}>Sugerido por IA</Text>}
                </Pressable>
              );
            })}
          </View>
          {guardando && <ActivityIndicator color="#2E7D32" />}
          {!!error && <Text style={styles.error}>{error}</Text>}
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
  avisoIa: { position: 'absolute', top: 12, left: 12, right: 12, backgroundColor: '#000a', padding: 8, borderRadius: 10 },
  avisoIaTexto: { color: '#fff', fontSize: 12, textAlign: 'center' },
  contenido: { padding: 16, gap: 12 },
  foto: { width: '100%', height: 260, borderRadius: 16 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sugerencia: { borderWidth: 2, borderRadius: 12, padding: 12, gap: 4, backgroundColor: '#fff' },
  textoIa: { fontSize: 16 },
  negrita: { fontWeight: '800' },
  detalleIa: { color: '#666', fontSize: 13 },
  titulo: { fontSize: 20, fontWeight: '700' },
  texto: { fontSize: 16, color: '#333', textAlign: 'center' },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  opcion: { width: '47%', padding: 14, borderWidth: 2, borderRadius: 12, alignItems: 'center' },
  opcionTexto: { textAlign: 'center' },
  etiquetaIa: { fontSize: 11, fontWeight: '700', color: '#2E7D32', marginTop: 4 },
  emoji: { fontSize: 32 },
  error: { color: '#C62828', textAlign: 'center' },
  enlace: { color: '#2E7D32', textAlign: 'center', padding: 8, fontWeight: '600' },
  tarjeta: { padding: 16, borderRadius: 16, gap: 8 },
  alerta: { color: '#C62828', fontWeight: '700', fontSize: 16 },
  puntos: { fontSize: 22, fontWeight: '800', color: '#2E7D32' },
  boton: { backgroundColor: '#2E7D32', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
