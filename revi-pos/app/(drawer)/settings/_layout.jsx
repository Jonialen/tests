import { Stack } from 'expo-router/stack';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function SettingsLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="empresa" />
      <Stack.Screen name="sitio" />
      <Stack.Screen name="sucursales" />
      <Stack.Screen name="alerta-de-notificaciones" />
      <Stack.Screen name="tema" />
      <Stack.Screen name="monedas" />
      <Stack.Screen name="categorias-de-productos" />
      <Stack.Screen name="categorias-de-complementos" />
      <Stack.Screen name="impuestos" />
      <Stack.Screen name="roles-y-permisos" />
      <Stack.Screen name="pasarela-sms" />
      <Stack.Screen name="pasarela-de-pago" />
    </Stack>
  );
}
