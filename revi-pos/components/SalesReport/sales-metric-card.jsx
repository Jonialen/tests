import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

/**
 * Sales Metric Card Component
 * Displays a metric card with icon, title, and value
 *
 * @param {Object} props
 * @param {string} props.title - Card title
 * @param {string|number} props.value - Metric value to display
 * @param {string} props.icon - Feather icon name
 * @param {string} props.iconBgColor - Icon container background color
 * @param {string} props.iconColor - Icon color
 * @param {Object} props.theme - Theme object from useColorScheme
 */
export function SalesMetricCard({
  title,
  value,
  icon,
  iconBgColor,
  iconColor,
  theme,
}) {
  return (
    <View style={[styles.cardWrapper, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
          <Feather name={icon} size={24} color={iconColor} />
        </View>

        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: theme.icon }]} numberOfLines={2}>
            {title}
          </Text>
          <Text style={[styles.value, { color: theme.text }]} numberOfLines={1}>
            {value ?? "-"}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
    minWidth: 280,
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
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
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 4,
  },
  value: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
});
