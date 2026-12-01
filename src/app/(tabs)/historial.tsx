import { useCallback, useState } from 'react';
import { View, Text, FlatList, Image, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { leerHistorial, borrarHistorial, Registro } from '@/lib/storage';
import { RESIDUOS, buscarResiduo } from '@/data/residuos';
import { META_SEMANAL, conteoPorTipo, nivel, precisionIa, puntosSemana } from '@/lib/estadisticas';
import { useSesion } from '@/lib/sesion';
import { confirmar } from '@/lib/confirmar';

export default function Historial() {
  const { usuario, cerrarSesion } = useSesion();
  const [lista, setLista] = useState<Registro[]>([]);
  const [sinConexion, setSinConexion] = useState(false);
  const [error, setError] = useState('');
  const [recargando, setRecargando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const r = await leerHistorial();
      setLista(r.lista);
      setSinConexion(r.sinConexion);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar el historial.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const recargar = async () => {
    setRecargando(true);
    await cargar();
    setRecargando(false);
  };

  const total = lista.reduce((suma, r) => suma + r.puntos, 0);
  const semana = puntosSemana(lista);
  const progreso = Math.min(semana / META_SEMANAL, 1);
  const conteo = conteoPorTipo(lista);
  const tiposUsados = RESIDUOS.filter((t) => conteo[t.id]);
  const ia = precisionIa(lista);

  const borrar = async () => {
    if (!(await confirmar('Borrar historial', '¿Seguro? Se perderán todos tus eco-puntos.', 'Borrar'))) return;
    try {
      await borrarHistorial();
      setLista([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo borrar.');
    }
  };

  const salir = async () => {
    if (await confirmar('Cerrar sesión', 'Tu progreso queda guardado en el servidor.', 'Salir')) await cerrarSesion();
  };

  const encabezado = (
    <View style={styles.encabezado}>
      {sinConexion && <Text style={styles.offline}>Sin conexión con el servidor: mostrando tu última copia guardada.</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}

      {/* Reto 4: meta semanal */}
      <View style={styles.tarjeta}>
        <Text style={styles.subtitulo}>Meta semanal</Text>
        <View style={styles.barra}>
          <View style={[styles.relleno, { width: `${progreso * 100}%` }]} />
        </View>
        <Text style={styles.fecha}>
          {semana} / {META_SEMANAL} eco-puntos esta semana
          {progreso >= 1 ? ' · ¡Meta cumplida! 🎉' : ''}
        </Text>
      </View>

      {/* Reto 3: estadísticas por tipo */}
      {tiposUsados.length > 0 && (
        <View style={styles.tarjeta}>
          <Text style={styles.subtitulo}>Residuos por tipo</Text>
          <View style={styles.chips}>
            {tiposUsados.map((t) => (
              <View key={t.id} style={[styles.chip, { borderColor: t.color }]}>
                <Text>{t.emoji} {t.nombre}: {conteo[t.id]}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Reto 6: qué tan bien acierta la IA */}
      {ia.sugeridas > 0 && (
        <View style={styles.tarjeta}>
          <Text style={styles.subtitulo}>🤖 Precisión de la IA</Text>
          <Text style={styles.fecha}>
            Acertó {ia.aciertos} de {ia.sugeridas} sugerencias ({Math.round((ia.aciertos / ia.sugeridas) * 100)} %)
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.flex}>
      <View style={styles.resumen}>
        <Text style={styles.blanco}>Hola, {usuario?.nombre} 👋</Text>
        <Text style={styles.total}>{total}</Text>
        <Text style={styles.blanco}>eco-puntos · {nivel(total)}</Text>
      </View>
      <FlatList
        data={lista}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={encabezado}
        refreshControl={<RefreshControl refreshing={recargando} onRefresh={recargar} colors={['#2E7D32']} />}
        ListEmptyComponent={<Text style={styles.vacio}>Aún no registras residuos.</Text>}
        renderItem={({ item }) => {
          const tipo = buscarResiduo(item.tipoId);
          return (
            <View style={styles.fila}>
              {/* La foto queda en el celular donde se tomó; en otro dispositivo se muestra el emoji. */}
              {item.fotoUri ? (
                <Image source={{ uri: item.fotoUri }} style={styles.mini} />
              ) : (
                <View style={[styles.mini, styles.sinFoto]}><Text style={styles.emoji}>{tipo?.emoji}</Text></View>
              )}
              <View style={styles.flex}>
                <Text style={styles.nombre}>{tipo?.emoji} {tipo?.nombre}</Text>
                <Text style={styles.fecha}>{new Date(item.fecha).toLocaleString('es-EC')}</Text>
              </View>
              <Text style={styles.pts}>+{item.puntos}</Text>
            </View>
          );
        }}
      />
      <View style={styles.pie}>
        {lista.length > 0 && (
          <Pressable style={styles.accion} onPress={borrar}>
            <Text style={styles.borrarTexto}>Borrar historial</Text>
          </Pressable>
        )}
        <Pressable style={styles.accion} onPress={salir}>
          <Text style={styles.salirTexto}>Cerrar sesión</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  resumen: { backgroundColor: '#2E7D32', padding: 20, alignItems: 'center' },
  total: { fontSize: 44, fontWeight: '800', color: '#fff' },
  blanco: { color: '#fff', fontSize: 16 },
  lista: { padding: 16, gap: 10 },
  encabezado: { gap: 10 },
  offline: { backgroundColor: '#FFF8E1', color: '#8D6E00', padding: 10, borderRadius: 10, textAlign: 'center' },
  error: { color: '#C62828', textAlign: 'center' },
  tarjeta: { backgroundColor: '#fff', padding: 14, borderRadius: 12, gap: 8, elevation: 2 },
  subtitulo: { fontWeight: '700', fontSize: 16, color: '#2E7D32' },
  barra: { height: 14, borderRadius: 7, backgroundColor: '#E0E0E0', overflow: 'hidden' },
  relleno: { height: '100%', backgroundColor: '#43A047' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 4 },
  vacio: { textAlign: 'center', color: '#777', marginTop: 40 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', padding: 10, borderRadius: 12, elevation: 2 },
  mini: { width: 56, height: 56, borderRadius: 8 },
  sinFoto: { backgroundColor: '#E8F5E9', justifyContent: 'center', alignItems: 'center' },
  emoji: { fontSize: 26 },
  nombre: { fontWeight: '700', fontSize: 16 },
  fecha: { color: '#777', fontSize: 12 },
  pts: { fontWeight: '800', color: '#2E7D32', fontSize: 18 },
  pie: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: '#eee' },
  accion: { padding: 16, alignItems: 'center' },
  borrarTexto: { color: '#C62828', fontWeight: '600' },
  salirTexto: { color: '#2E7D32', fontWeight: '600' },
});
