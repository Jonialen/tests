import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";

import { Loading } from "@/components/loading";
import { Colors } from "@/constants/theme";
import { getMostPopularItems } from "@/services/dashboard";
import { PopularItemCard } from "./popular-item-card";

/**
 * MostPopularItemsComponent
 * Muestra los items más populares del dashboard
 */
export function MostPopularItemsComponent() {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [popularItems, setPopularItems] = useState([]);

  /**
   * Obtener los items más populares
   */
  const fetchPopularItems = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getMostPopularItems();
      const data = response.data.data;
      setPopularItems(data);
    } catch (error) {
      console.error("Error fetching popular items:", error);
      setError("Error al cargar los items más populares");
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Cargar datos al montar el componente
   */
  useEffect(() => {
    fetchPopularItems();
  }, [fetchPopularItems]);

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.text }]}>
            Items Más Populares
          </Text>
          <Text style={[styles.subtitle, { color: theme.icon }]}>
            Los productos más vendidos
          </Text>
        </View>
        <View style={styles.iconContainer}>
          <Ionicons name="flame" size={32} color={Colors.palette.secondary} />
        </View>
      </View>

      {/* Error message */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: Colors.palette.error }]}>
            {error}
          </Text>
        </View>
      )}

      {/* Items Grid */}
      {popularItems.length > 0 && (
        <View style={styles.grid}>
          {popularItems.map((item, index) => (
            <View key={item.id} style={styles.gridItem}>
              <PopularItemCard item={item} index={index} />
            </View>
          ))}
        </View>
      )}

      {/* Empty State */}
      {!loading && !error && popularItems.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: theme.icon }]}>
            No hay items populares disponibles.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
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
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  iconContainer: {
    marginLeft: 12,
  },
  errorContainer: {
    padding: 16,
    marginBottom: 16,
    backgroundColor: "#FFEBEE",
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.palette.error,
  },
  errorText: {
    fontSize: 14,
    fontWeight: "500",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  gridItem: {
    flex: 1,
    minWidth: 280,
  },
  emptyContainer: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
