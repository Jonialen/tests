import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

/**
 * Componente MetricCard
 * Muestra una tarjeta de métricas con ícono, título, valor y texto en la parte inferior
 *
 * @param {Object} props
 * @param {string} props.title - Título de la card
 * @param {string|number} props.value - Valor de la métrica a mostrar
 * @param {string} props.icon - Nombre del ícono de Ionicons
 * @param {string} props.iconBgColor - Color de fondo del contenedor del ícono
 * @param {string} props.iconColor - Color del ícono
 * @param {string} props.footerText - Texto en la parte inferior de la card
 * @param {string} props.footerColor - Color del texto en la parte inferior
 * @param {Object} props.theme - Objeto de theme que utiliza useColorScheme
 */
export function MetricCard({
  title,
  value,
  icon,
  iconBgColor,
  iconColor,
  footerText,
  footerColor,
  theme,
}) {
  return (
    <View style={[styles.cardWrapper, { backgroundColor: theme.background }]}>
      {/* Encabezado con ícono, título y valor */}
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
          <Ionicons name={icon} size={24} color={iconColor} />
        </View>

        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: theme.icon }]}>{title}</Text>
          <Text style={[styles.value, { color: theme.text }]}>
            {value ?? "-"}
          </Text>
        </View>
      </View>

      {/* Parte inferior */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: footerColor }]}>
          {footerText}
        </Text>
        <Ionicons name="arrow-forward" size={12} color={footerColor} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
    minWidth: 280,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 4,
  },
  value: {
    fontSize: 24,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  footerText: {
    fontSize: 12,
    fontWeight: "500",
  },
});
