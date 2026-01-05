import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/**
 * Componente básico de loading/carga
 * @param {Object} props
 * @param {string} props.size - Tamaño del indicador ('small' | 'large')
 * @param {string} props.color - Color personalizado del indicador
 */
export function Loading({ size = 'large', color }) {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const indicatorColor = color || theme.tint;

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={indicatorColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
