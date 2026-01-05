import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';

import { Loading } from '@/components/loading';
import { Colors } from '@/constants/theme';
import { DateRangePicker } from '@/components/common';
import { getSalesSummary } from '@/services/dashboard';
import { SalesChart } from './sales-chart';

/**
 * SalesSummaryComponent
 * Muestra resumen de ventas con gráfico de área
 */
export function SalesSummaryComponent() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    first_date: null,
    last_date: null,
  });
  const [salesData, setSalesData] = useState({
    total_sales: null,
    avg_per_day: null,
    per_day_sales: [],
  });

  /**
   * Obtener resumen de ventas
   */
  const fetchSalesSummary = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getSalesSummary(dateRange);
      const data = response.data.data;

      setSalesData({
        total_sales: data.total_sales,
        avg_per_day: data.avg_per_day,
        per_day_sales: data.per_day_sales,
      });
    } catch (error) {
      console.error('Error fetching sales summary:', error);
      setError('Error al cargar resumen de ventas');
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  /**
   * Manejar cambio de rango de fechas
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
      fetchSalesSummary();
    }
  }, [dateRange, fetchSalesSummary]);

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header con título y date picker */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          Resumen de Ventas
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

      {/* Summary cards */}
      <View style={styles.summaryContainer}>
        <View style={[styles.summaryCard, { borderColor: theme.icon + '20' }]}>
          <View style={styles.summaryContent}>
            <Text style={[styles.summaryValue, { color: theme.text }]}>
              {salesData.total_sales ?? '-'}
            </Text>
          </View>
          <Text style={[styles.summaryLabel, { color: theme.icon }]}>
            Ventas totales
          </Text>
        </View>

        <View style={[styles.summaryCard, { borderColor: theme.icon + '20' }]}>
          <View style={styles.summaryContent}>
            <Text style={[styles.summaryValue, { color: theme.text }]}>
              {salesData.avg_per_day ?? '-'}
            </Text>
          </View>
          <Text style={[styles.summaryLabel, { color: theme.icon }]}>
            Promedio por día
          </Text>
        </View>
      </View>

      {/* Chart */}
      {salesData.per_day_sales.length > 0 && (
        <SalesChart data={salesData.per_day_sales} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    flexWrap: 'wrap',
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    minWidth: 150,
  },
  datePickerContainer: {
    flexShrink: 0,
  },
  errorContainer: {
    padding: 16,
    marginBottom: 16,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#D61020',
  },
  errorText: {
    fontSize: 14,
    fontWeight: '500',
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
});
