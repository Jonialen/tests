import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

/**
 * Componente StatCard
 * Muestra una tarjeta de estadística con un ícono, label y valor
 * @param {Object} props
 * @param {string} props.label - Label de la estadistica
 * @param {string|number} props.value - Valor a mostrar en la card
 * @param {string} props.icon - Nombre del ícono de Ionicons
 * @param {string} props.borderColor - Color del borde izquierdo de la card
 * @param {string} props.backgroundColor - Color de fondo del contenedor del ícono
 * @param {string} props.iconColor - Color del ícono
 * @param {Object} props.theme - Objeto theme de useColorScheme
 */
export function StatCard({
  label,
  value,
  icon,
  borderColor,
  backgroundColor,
  iconColor,
  theme,
}) {
  return (
    <View
      style={[
        styles.cardWrapper,
        {
          backgroundColor: theme.background,
          borderLeftColor: borderColor,
        },
      ]}
    >
      <View style={styles.cardContent}>
        <View style={styles.cardTextContainer}>
          <Text style={[styles.cardLabel, { color: theme.icon }]}>{label}</Text>
          <Text style={[styles.cardValue, { color: theme.text }]}>
            {value ?? "-"}
          </Text>
        </View>

        <View style={[styles.iconContainer, { backgroundColor }]}>
          <Ionicons name={icon} size={32} color={iconColor} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
    minWidth: 280,
    borderLeftWidth: 4,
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
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTextContainer: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: "700",
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
