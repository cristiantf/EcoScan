import { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as Location from 'expo-location';
import { borrarPunto, crearPunto, distanciaKm, listarPuntos, type Punto } from '@/data/puntos';
import { useSesion } from '@/lib/sesion';
import FormularioPunto from '@/components/formulario-punto';
// Metro elige mapa-puntos.web.tsx en la web y mapa-puntos.tsx en Android/iOS,
// porque react-native-maps no funciona en el navegador.
import MapaPuntos from '@/components/mapa-puntos';

export default function Mapa() {
  const { usuario } = useSesion();
  const [ubicacion, setUbicacion] = useState<Location.LocationObject | null>(null);
  const [error, setError] = useState('');
  const [puntos, setPuntos] = useState<Punto[]>([]);
  const [errorPuntos, setErrorPuntos] = useState('');
  const [nuevo, setNuevo] = useState<{ lat: number; lng: number } | null>(null);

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

  // Recarga los puntos cada vez que entras a la pestaña (otros usuarios pueden haber agregado).
  const cargarPuntos = useCallback(() => {
    listarPuntos()
      .then((lista) => {
        setPuntos(lista);
        setErrorPuntos('');
      })
      .catch((e) => setErrorPuntos(e instanceof Error ? e.message : 'No se pudieron cargar los puntos.'));
  }, []);
  useFocusEffect(cargarPuntos);

  const guardarNuevo = async (datos: { nombre: string; acepta: string }) => {
    if (!nuevo) return;
    const punto = await crearPunto({ ...datos, ...nuevo });
    setPuntos((lista) => [...lista, punto]);
    setNuevo(null);
  };

  const borrar = async (punto: Punto) => {
    await borrarPunto(punto.id);
    setPuntos((lista) => lista.filter((p) => p.id !== punto.id));
  };

  if (error) return <View style={styles.centro}><Text style={styles.texto}>{error}</Text></View>;
  if (!ubicacion) return <View style={styles.centro}><ActivityIndicator size="large" color="#2E7D32" /></View>;

  const { latitude, longitude } = ubicacion.coords;
  const ordenados = puntos
    .map((p) => ({ ...p, km: distanciaKm(latitude, longitude, p.lat, p.lng) }))
    .sort((a, b) => a.km - b.km);

  return (
    <View style={styles.flex}>
      <MapaPuntos
        latitude={latitude}
        longitude={longitude}
        puntos={ordenados}
        usuarioId={usuario?.id ?? null}
        onAgregarEn={(lat, lng) => setNuevo({ lat, lng })}
        onBorrar={borrar}
      />
      <Pressable style={styles.agregar} onPress={() => setNuevo({ lat: latitude, lng: longitude })} accessibilityLabel="Agregar punto en mi ubicación">
        <Text style={styles.agregarTexto}>＋ Punto aquí</Text>
      </Pressable>
      {!!errorPuntos && (
        <Pressable style={styles.errorCaja} onPress={cargarPuntos}>
          <Text style={styles.errorTexto}>{errorPuntos} Toca para reintentar.</Text>
        </Pressable>
      )}
      <FormularioPunto coordenadas={nuevo} onCancelar={() => setNuevo(null)} onGuardar={guardarNuevo} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  texto: { fontSize: 16, textAlign: 'center' },
  agregar: {
    position: 'absolute', top: 12, right: 12, backgroundColor: '#2E7D32',
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22, elevation: 4,
  },
  agregarTexto: { color: '#fff', fontWeight: '700' },
  errorCaja: { position: 'absolute', top: 60, left: 12, right: 12, backgroundColor: '#FFEBEE', padding: 10, borderRadius: 10 },
  errorTexto: { color: '#C62828', textAlign: 'center', fontSize: 13 },
});
