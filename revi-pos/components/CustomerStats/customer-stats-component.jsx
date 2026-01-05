import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";

import { DateRangePicker } from "@/components/common";
import { Loading } from "@/components/loading";
import { Colors } from "@/constants/theme";
import { getCustomerStats } from "@/services/dashboard";
import { CustomerChart } from "./customer-chart";

/**
 * CustomerStatsComponent
 * Muestra estadísticas de clientes por hora del día con gráfico de barras
 */
export function CustomerStatsComponent() {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    first_date: null,
    last_date: null,
  });
  const [customerData, setCustomerData] = useState({
    total_customers: [],
    times: [],
  });

  /**
   * Obtener estadísticas de clientes
   */
  const fetchCustomerStats = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getCustomerStats(dateRange);
      const data = response.data.data;

      setCustomerData({
        total_customers: data.total_customers,
        times: data.times,
      });
    } catch (error) {
      console.error("Error fetching customer stats:", error);
      setError("Error al cargar estadísticas de clientes");
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  /**
   * Manejar el cambio de rango de fechas
   */
  const handleDateChange = useCallback((startDate, endDate) => {
    setDateRange({
      first_date: startDate,
      last_date: endDate,
    });
  }, []);

  /**
   * Inicializar componente con el rango de fechas del mes actual
   */
  useEffect(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    setDateRange({
      first_date: startOfMonth,
      last_date: endOfMonth,
    });
  }, []);

  /**
   * Cargar datos cuando cambie el rango de fechas
   */
  useEffect(() => {
    if (dateRange.first_date && dateRange.last_date) {
      fetchCustomerStats();
    }
  }, [dateRange, fetchCustomerStats]);

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header con título y date picker */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          Estadísticas de Órdenes
        </Text>
        <View style={styles.datePickerContainer}>
          <DateRangePicker
            startDate={dateRange.first_date}
            endDate={dateRange.last_date}
            onDateChange={handleDateChange}
          />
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

      {/* Chart */}
      {customerData.total_customers.length > 0 && (
        <CustomerChart
          data={customerData.total_customers}
          labels={customerData.times}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 24,
    marginBottom: 36,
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
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    flexWrap: "wrap",
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeigth: "700",
    flex: 1,
    minWidth: 150,
  },
  datePickerContainer: {
    flexShrink: 0,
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
});
