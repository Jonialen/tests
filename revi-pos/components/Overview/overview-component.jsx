import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";

import { DateRangePicker } from "@/components/common";
import { Loading } from "@/components/loading";
import { Colors } from "@/constants/theme";
import { useDashboard } from "@/contexts/dashboard-context";
import { getTotalOrders, getTotalSales } from "@/services/dashboard";
import { StatCard } from "./stat-card";

/**
 * OverviewComponent
 * Muestra tarjetas de overview del dashboard con estadísticas de ventas y órdenes
 */
export function OverviewComponent() {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];
  const { dateRange, updateDateRange } = useDashboard();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total_sales: null,
    total_orders: null,
  });

  /**
   * Obtener todas las estadísticas del dashboard
   */
  const fetchAllStats = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [salesRes, ordersRes] = await Promise.all([
        getTotalSales(dateRange),
        getTotalOrders(dateRange),
      ]);

      setStats({
        total_sales: salesRes.data.data.total_sales,
        total_orders: ordersRes.data.data.total_orders,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      setError("Error al cargar estadísticas");
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  /**
   * Refrescar las estadísticas cuando cambie el rango de fechas
   */
  useEffect(() => {
    if (dateRange.first_date && dateRange.last_date) {
      fetchAllStats();
    }
  }, [dateRange, fetchAllStats]);

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      {/* Date Range Picker */}
      <View style={styles.datePickerContainer}>
        <DateRangePicker
          startDate={dateRange.first_date}
          endDate={dateRange.last_date}
          onDateChange={updateDateRange}
        />
      </View>

      {/* Mensaje de Error */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: Colors.palette.error }]}>
            {error}
          </Text>
        </View>
      )}

      {/* Stats Cards */}
      <View style={styles.cardsContainer}>
        <StatCard
          label="Ventas Totales"
          value={stats.total_sales}
          icon="cash-outline"
          borderColor="#FF5722"
          backgroundColor="#FFF3E0"
          iconColor="#FF5722"
          theme={theme}
        />

        <StatCard
          label="Órdenes Totales"
          value={stats.total_orders}
          icon="receipt-outline"
          borderColor="#FF9800"
          backgroundColor="#FFF3E0"
          iconColor="#FF9800"
          theme={theme}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 36,
  },
  datePickerContainer: {
    alignItems: "flex-end",
    marginBottom: 24,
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
    fontWeigth: "500",
  },
  cardsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
});
