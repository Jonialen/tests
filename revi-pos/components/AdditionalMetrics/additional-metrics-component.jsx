import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";

import { Loading } from "@/components/loading";
import { Colors } from "@/constants/theme";
import { useDashboard } from "@/contexts/dashboard-context";
import { getAdditionalMetrics } from "@/services/dashboard";
import { MetricCard } from "./metric-card";

/**
 * AdditionalMetricsComponent
 * Muestra métricas adicionales en el dashboard
 */
export function AdditionalMetricsComponent() {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];
  const { dateRange } = useDashboard();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [metrics, setMetrics] = useState({
    avg_order_value: null,
    repeat_rate: null,
    loyalty_sales: null,
    upsell_revenue: null,
    time_saved: null,
    new_customers: null,
  });

  /**
   * Obtener métricas adicionales
   */
  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getAdditionalMetrics(dateRange);
      const data = response.data.data;

      setMetrics({
        avg_order_value: data.avg_order_value,
        repeat_rate: data.repeat_rate,
        loyalty_sales: data.loyalty_sales,
        upsell_revenue: data.upsell_revenue,
        time_saved: data.time_saved,
        new_customers: data.profiles_created,
      });
    } catch (error) {
      console.error("Error fetching additional metrics:", error);
      setError("Error al cargar métricas adicionales");
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  /**
   * Cargar métricas cuando cambie el rango de fechas
   */
  useEffect(() => {
    if (dateRange.first_date && dateRange.last_date) {
      fetchMetrics();
    }
  }, [dateRange, fetchMetrics]);

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      {/* Mensaje de Error */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: Colors.palette.error }]}>
            {error}
          </Text>
        </View>
      )}

      <View style={styles.grid}>
        {/* Valor promedio de pedido */}
        <MetricCard
          title="Mayor valor promedio de pedido"
          value={metrics.avg_order_value}
          icon="trending-up-outline"
          iconBgColor="#FEF2F2"
          iconColor="#EF4444"
          footerText="Por pedido vs mostrado"
          footerColor="#DC2626"
          theme={theme}
        />

        {/* Tasa de clientes recurrentes */}
        <MetricCard
          title="Aumento en visitas repetidas"
          value={metrics.repeat_rate ? `+${metrics.repeat_rate}%` : null}
          icon="refresh-outline"
          iconBgColor="#F0FDF4"
          iconColor="#22C55E"
          footerText="Tendencia de clientes recurrentes"
          footerColor="#16A34A"
          theme={theme}
        />

        {/* Ventas impulsadas por lealtad */}
        <MetricCard
          title="Ventas impulsadas por lealtad"
          value={metrics.loyalty_sales}
          icon="gift-outline"
          iconBgColor="#FFF7ED"
          iconColor="#F97316"
          footerText="Desde recompensas"
          footerColor="#EA580C"
          theme={theme}
        />

        {/* Ingresos de venta adicional */}
        <MetricCard
          title="Ingresos de venta adicional"
          value={metrics.upsell_revenue}
          icon="cash-outline"
          iconBgColor="#F0FDFA"
          iconColor="#14B8A6"
          footerText="Desde actualizaciones"
          footerColor="#0D9488"
          theme={theme}
        />

        {/* Tiempo laboral ahorrado */}
        <MetricCard
          title="Tiempo laboral ahorrado"
          value={metrics.time_saved ? `${metrics.time_saved}h` : null}
          icon="time-outline"
          iconBgColor="#EFF6FF"
          iconColor="#3B82F6"
          footerText="Eficiencia laboral"
          footerColor="#2563EB"
          theme={theme}
        />

        {/* Perfiles de clientes creados */}
        <MetricCard
          title="Perfiles de clientes creados"
          value={metrics.new_customers ? `+${metrics.new_customers}` : null}
          icon="person-add-outline"
          iconBgColor="#F5F3FF"
          iconColor="#A855F7"
          footerText="Perfiles agregados"
          footerColor="#9333EA"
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
});
