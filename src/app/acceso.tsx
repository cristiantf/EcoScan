// Pantalla de inicio de sesión y creación de cuenta.
import { useState } from 'react';
import {
  Text, TextInput, Pressable, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Image,
} from 'react-native';
import { useSesion } from '@/lib/sesion';
import { API_URL } from '@/lib/api';

export default function Acceso() {
  const { iniciarSesion, registrarse } = useSesion();
  const [modo, setModo] = useState<'login' | 'registro'>('login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const esRegistro = modo === 'registro';

  const enviar = async () => {
    setError('');
    setEnviando(true);
    try {
      if (esRegistro) await registrarse(nombre, email, password);
      else await iniciarSesion(email, password);
      // Al haber usuario, Stack.Protected muestra las pestañas automáticamente.
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ocurrió un error.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Image source={require('../../assets/images/icon.png')} style={styles.logo} />
        <Text style={styles.titulo}>EcoScan</Text>
        <Text style={styles.subtitulo}>{esRegistro ? 'Crea tu cuenta para guardar tu progreso' : 'Inicia sesión para continuar'}</Text>

        {esRegistro && (
          <TextInput style={styles.campo} placeholder="Nombre" value={nombre} onChangeText={setNombre} autoComplete="name" />
        )}
        <TextInput
          style={styles.campo} placeholder="Correo" value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" autoComplete="email"
        />
        <TextInput
          style={styles.campo} placeholder="Contraseña (mínimo 6 caracteres)" value={password} onChangeText={setPassword}
          secureTextEntry autoComplete={esRegistro ? 'new-password' : 'current-password'} onSubmitEditing={enviar}
        />

        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable style={[styles.boton, enviando && styles.desactivado]} onPress={enviar} disabled={enviando}>
          {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botonTexto}>{esRegistro ? 'Crear cuenta' : 'Entrar'}</Text>}
        </Pressable>

        <Pressable onPress={() => { setModo(esRegistro ? 'login' : 'registro'); setError(''); }}>
          <Text style={styles.enlace}>{esRegistro ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}</Text>
        </Pressable>

        <Text style={styles.servidor}>Servidor: {API_URL}</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F1F8E9' },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12, maxWidth: 480, width: '100%', alignSelf: 'center' },
  logo: { width: 96, height: 96, borderRadius: 22, alignSelf: 'center' },
  titulo: { fontSize: 32, fontWeight: '800', color: '#2E7D32', textAlign: 'center' },
  subtitulo: { fontSize: 16, color: '#555', textAlign: 'center', marginBottom: 8 },
  campo: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#C8E6C9', borderRadius: 12, padding: 14, fontSize: 16 },
  error: { color: '#C62828', textAlign: 'center' },
  boton: { backgroundColor: '#2E7D32', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  desactivado: { opacity: 0.6 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  enlace: { color: '#2E7D32', textAlign: 'center', padding: 8, fontWeight: '600' },
  servidor: { color: '#999', fontSize: 11, textAlign: 'center', marginTop: 16 },
});
