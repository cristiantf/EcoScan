import { Tabs } from 'expo-router/js-tabs';
import Ionicons from '@expo/vector-icons/Ionicons';

const VERDE = '#2E7D32';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: VERDE,
        headerStyle: { backgroundColor: VERDE },
        headerTintColor: '#fff',
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Escanear', tabBarIcon: ({ color, size }) => <Ionicons name="camera" size={size} color={color as string} /> }}
      />
      <Tabs.Screen
        name="mapa"
        options={{ title: 'Mapa', tabBarIcon: ({ color, size }) => <Ionicons name="map" size={size} color={color as string} /> }}
      />
      <Tabs.Screen
        name="historial"
        options={{ title: 'Historial', tabBarIcon: ({ color, size }) => <Ionicons name="leaf" size={size} color={color as string} /> }}
      />
    </Tabs>
  );
}
