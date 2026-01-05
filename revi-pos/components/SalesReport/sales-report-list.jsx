import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { DataTable } from "@/components/data-table";
import {
  DateRangeFilter,
  ExportDropdown,
  FilterDropdown,
  SalesMetricCard,
  TableLimitDropdown,
} from "@/components/SalesReport";
import { Colors } from "@/constants/theme";
import {
  getSalesReportList,
  getSalesReportOverview,
} from "@/services/sales-report-service";

// Enums - Based on backend specifications
const PAYMENT_STATUS = {
  PAID: 5,
  UNPAID: 10,
};

const ORDER_STATUS = {
  PENDING: 5,
  ACCEPT: 10,
  PREPARING: 15,
  PREPARED: 20,
  OUT_FOR_DELIVERY: 25,
  DELIVERED: 30,
  CANCELED: 35,
  REJECTED: 40,
  RETURNED: 45,
};

const SOURCE = {
  WEB: 10,
  POS: 15,
  APP: 20, // Kiosk
};

const POS_PAYMENT_METHOD = {
  CASH: -5,
  CARD: -10,
  MOBILE_BANKING: -15,
  OTHER: -20,
};

/**
 * Sales Report List Component
 * Displays overview metrics and detailed sales data table
 */
export function SalesReportList({ theme }) {
  // State
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [salesData, setSalesData] = useState([]);
  const [overview, setOverview] = useState({
    total_orders: 0,
    total_earnings: "Q 0.00",
    total_discounts: "Q 0.00",
    total_delivery_charges: "Q 0.00",
    total_refunded: 0,
    total_cancelled: 0,
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  });
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const filterHeight = useRef(new Animated.Value(0)).current;

  // Filters
  const [filters, setFilters] = useState({
    order_serial_no: "",
    status: null,
    payment_status: PAYMENT_STATUS.PAID,
    payment_method: null,
    from_date: getFirstDayOfMonth(),
    to_date: getLastDayOfMonth(),
    source: null,
  });

  const errorColor = theme?.error ?? Colors.palette.error;
  const successColor = theme?.success ?? Colors.palette.success;

  /**
   * Fetch sales report data
   */
  const fetchSalesReport = useCallback(
    async (page = 1, showRefresh = false, customFilters = null) => {
      if (showRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const filtersToUse = customFilters ?? filters;
        const params = {
          page,
          per_page: pagination.per_page,
          ...filtersToUse,
        };

        const [reportResponse, overviewResponse] = await Promise.all([
          getSalesReportList(params),
          getSalesReportOverview(filtersToUse),
        ]);

        // Handle paginated response structure
        if (reportResponse.data?.data) {
          setSalesData(reportResponse.data.data);
          setPagination({
            current_page: reportResponse.data.meta?.current_page ?? 1,
            per_page: reportResponse.data.meta?.per_page ?? 10,
            total: reportResponse.data.meta?.total ?? 0,
            last_page: reportResponse.data.meta?.last_page ?? 1,
          });
        }

        // Handle overview response
        if (overviewResponse.data?.data) {
          setOverview(overviewResponse.data.data);
        }
      } catch (err) {
        setError("No se pudieron cargar los datos del reporte");
        if (__DEV__) {
          console.error("Error fetching sales report:", err);
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [filters, pagination.per_page]
  );

  useEffect(() => {
    fetchSalesReport();
  }, []);

  /**
   * Toggle filters visibility with animation
   */
  const toggleFilters = () => {
    const toValue = showFilters ? 0 : 1;
    setShowFilters(!showFilters);

    Animated.timing(filterHeight, {
      toValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  /**
   * Handle filter changes
   */
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  /**
   * Handle search
   */
  const handleSearch = () => {
    fetchSalesReport(1);
  };

  /**
   * Handle clear filters
   */
  const handleClearFilters = () => {
    const clearedFilters = {
      order_serial_no: "",
      status: null,
      payment_status: PAYMENT_STATUS.PAID,
      payment_method: null,
      from_date: getFirstDayOfMonth(),
      to_date: getLastDayOfMonth(),
      source: null,
    };
    setFilters(clearedFilters);
    fetchSalesReport(1, false, clearedFilters);
  };

  /**
   * Handle page change
   */
  const handlePageChange = (page) => {
    fetchSalesReport(page);
  };

  /**
   * Handle per page limit change
   */
  const handlePerPageChange = async (newLimit) => {
    // Update pagination state
    setPagination((prev) => ({ ...prev, per_page: newLimit, current_page: 1 }));

    // Fetch with new limit immediately
    setIsLoading(true);
    setError(null);

    try {
      const params = {
        page: 1,
        per_page: newLimit,
        ...filters,
      };

      const [reportResponse, overviewResponse] = await Promise.all([
        getSalesReportList(params),
        getSalesReportOverview(filters),
      ]);

      if (reportResponse.data?.data) {
        setSalesData(reportResponse.data.data);
        setPagination({
          current_page: reportResponse.data.meta?.current_page ?? 1,
          per_page: reportResponse.data.meta?.per_page ?? newLimit,
          total: reportResponse.data.meta?.total ?? 0,
          last_page: reportResponse.data.meta?.last_page ?? 1,
        });
      }

      if (overviewResponse.data?.data) {
        setOverview(overviewResponse.data.data);
      }
    } catch (err) {
      setError("No se pudieron cargar los datos del reporte");
      if (__DEV__) {
        console.error("Error fetching sales report:", err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle Excel export
   */
  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      // For now, show a message that export is not yet implemented
      // TODO: Implement proper file download/sharing when backend is ready
      alert("La función de exportar a Excel estará disponible próximamente");
    } catch (err) {
      setError("No se pudo exportar a Excel");
      if (__DEV__) {
        console.error("Error exporting to Excel:", err);
      }
    } finally {
      setIsExporting(false);
    }
  };

  /**
   * Handle PDF export
   */
  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      // For now, show a message that export is not yet implemented
      // TODO: Implement proper file download/sharing when backend is ready
      alert("La función de exportar a PDF estará disponible próximamente");
    } catch (err) {
      setError("No se pudo exportar a PDF");
      if (__DEV__) {
        console.error("Error exporting to PDF:", err);
      }
    } finally {
      setIsExporting(false);
    }
  };

  /**
   * Get payment status pill style
   */
  const getPaymentStatusStyle = (status) => {
    const isPaid = status === PAYMENT_STATUS.PAID;
    return {
      backgroundColor: isPaid ? `${successColor}20` : `${errorColor}20`,
      color: isPaid ? successColor : errorColor,
    };
  };

  /**
   * Get order status pill style
   */
  const getOrderStatusStyle = (status) => {
    switch (status) {
      case ORDER_STATUS.DELIVERED:
        return { backgroundColor: "#DCFCE7", color: "#15803D" };
      case ORDER_STATUS.PENDING:
        return { backgroundColor: "#FEF3C7", color: "#B45309" };
      case ORDER_STATUS.CANCELED:
      case ORDER_STATUS.REJECTED:
        return { backgroundColor: `${errorColor}20`, color: errorColor };
      default:
        return { backgroundColor: "#E0F2FE", color: "#0369A1" };
    }
  };

  /**
   * Get status label
   */
  const getStatusLabel = (status) => {
    const labels = {
      [ORDER_STATUS.PENDING]: "Pendiente",
      [ORDER_STATUS.ACCEPT]: "Aceptado",
      [ORDER_STATUS.PREPARING]: "Preparando",
      [ORDER_STATUS.PREPARED]: "Preparado",
      [ORDER_STATUS.OUT_FOR_DELIVERY]: "En camino",
      [ORDER_STATUS.DELIVERED]: "Entregado",
      [ORDER_STATUS.CANCELED]: "Cancelado",
      [ORDER_STATUS.REJECTED]: "Rechazado",
      [ORDER_STATUS.RETURNED]: "Devuelto",
    };
    return labels[status] ?? "Desconocido";
  };

  /**
   * Get payment method label
   */
  const getPaymentMethodLabel = (item) => {
    // If has transaction, use it (e.g., "VISA", "MASTERCARD")
    if (item.transaction) {
      return item.transaction;
    }

    // If source is POS, use pos_payment_method
    if (item.source === SOURCE.POS && item.pos_payment_method) {
      const posMethodLabels = {
        5: "Efectivo",
        10: "Tarjeta",
        15: "Banca Móvil",
        20: "Otro",
      };
      return posMethodLabels[item.pos_payment_method] ?? "N/A";
    }

    // Otherwise use payment_method
    const methodLabels = {
      1: "Contra entrega",
      2: "E-Wallet",
      3: "PayPal",
    };
    return methodLabels[item.payment_method] ?? "N/A";
  };

  /**
   * Table columns configuration
   */
  const tableColumns = [
    { key: "order_serial_no", label: "ID Orden", flex: 1 },
    { key: "order_datetime", label: "Fecha", flex: 1.2 },
    {
      key: "total_currency_price",
      label: "Total",
      flex: 1,
      render: (item) => (
        <Text
          style={[styles.cellText, { color: theme.text }]}
          numberOfLines={1}
        >
          {item.total_currency_price ?? item.total_amount_price ?? "—"}
        </Text>
      ),
    },
    { key: "discount_amount_price", label: "Descuento", flex: 1 },
    { key: "delivery_charge_amount_price", label: "Envío", flex: 1 },
    {
      key: "payment_method",
      label: "Método",
      flex: 1,
      render: (item) => (
        <Text
          style={[styles.cellText, { color: theme.text }]}
          numberOfLines={1}
        >
          {getPaymentMethodLabel(item)}
        </Text>
      ),
    },
    {
      key: "payment_status",
      label: "Pago",
      flex: 0.9,
      render: (item) => {
        const statusStyle = getPaymentStatusStyle(item.payment_status);
        return (
          <View
            style={[
              styles.statusPill,
              { backgroundColor: statusStyle.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: statusStyle.color }]}>
              {item.payment_status === PAYMENT_STATUS.PAID
                ? "Pagado"
                : "Pendiente"}
            </Text>
          </View>
        );
      },
    },
    {
      key: "status",
      label: "Estado",
      flex: 1,
      render: (item) => {
        // Show refunded status if applicable
        if (item.refunded) {
          return (
            <View
              style={[
                styles.statusPill,
                { backgroundColor: `${errorColor}20` },
              ]}
            >
              <Text style={[styles.statusText, { color: errorColor }]}>
                Reembolsado
              </Text>
            </View>
          );
        }

        // Show cancelled with reason if applicable
        if (item.status === ORDER_STATUS.CANCELED && item.cancellation_reason) {
          return (
            <View style={[styles.statusPill, { backgroundColor: "#F5F5F5" }]}>
              <Text style={[styles.statusText, { color: "#6B7280" }]}>
                Cancelado
              </Text>
            </View>
          );
        }

        // Default status display
        const statusStyle = getOrderStatusStyle(item.status);
        return (
          <View
            style={[
              styles.statusPill,
              { backgroundColor: statusStyle.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: statusStyle.color }]}>
              {getStatusLabel(item.status)}
            </Text>
          </View>
        );
      },
    },
  ];

  const animatedHeight = filterHeight.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 500], // Adjust this value based on your filter section height
  });

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
    >
      {/* Controls Bar */}
      <View
        style={[
          styles.controlsBar,
          { backgroundColor: theme.background, borderColor: "#E2E8F0" },
        ]}
      >
        <View style={styles.controlsActions}>
          <TableLimitDropdown
            value={pagination.per_page}
            onChange={handlePerPageChange}
            total={pagination.total}
            theme={theme}
          />

          <TouchableOpacity
            style={[
              styles.filterButton,
              {
                borderColor: theme.border,
                backgroundColor: theme.cardSecondary,
              },
            ]}
            onPress={toggleFilters}
            activeOpacity={0.7}
          >
            <Feather name="filter" size={16} color={theme.text} />
            <Text style={[styles.filterButtonText, { color: theme.text }]}>
              Filtros
            </Text>
            <Feather
              name={showFilters ? "chevron-up" : "chevron-down"}
              size={16}
              color={theme.icon}
            />
          </TouchableOpacity>

          <ExportDropdown
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            theme={theme}
            isExporting={isExporting}
          />
        </View>
      </View>

      {/* Collapsible Filters Section */}
      <Animated.View
        style={[
          styles.filtersSection,
          {
            maxHeight: animatedHeight,
            opacity: filterHeight,
            overflow: "hidden",
          },
        ]}
      >
        {showFilters && (
          <View
            style={[
              styles.filtersContent,
              {
                borderTopColor: `${theme.icon}30`,
                backgroundColor: theme.background,
              },
            ]}
          >
            <View style={styles.filtersGrid}>
              {/* Order ID Filter */}
              <View style={styles.filterField}>
                <Text style={[styles.filterLabel, { color: theme.icon }]}>
                  ID de Orden
                </Text>
                <TextInput
                  style={[
                    styles.filterInput,
                    {
                      borderColor: theme.icon,
                      color: theme.text,
                      backgroundColor: theme.card,
                    },
                  ]}
                  placeholder="Buscar por ID"
                  placeholderTextColor={`${theme.icon}88`}
                  value={filters.order_serial_no}
                  onChangeText={(value) =>
                    handleFilterChange("order_serial_no", value)
                  }
                />
              </View>

              {/* Order Status Filter */}
              <View style={styles.filterField}>
                <FilterDropdown
                  label="Estado"
                  value={filters.status}
                  onChange={(value) => handleFilterChange("status", value)}
                  options={[
                    { value: ORDER_STATUS.PENDING, label: "Pendiente" },
                    { value: ORDER_STATUS.ACCEPT, label: "Aceptar" },
                    { value: ORDER_STATUS.PREPARING, label: "Preparando" },
                    { value: ORDER_STATUS.PREPARED, label: "Preparado" },
                    {
                      value: ORDER_STATUS.OUT_FOR_DELIVERY,
                      label: "En Camino",
                    },
                    { value: ORDER_STATUS.DELIVERED, label: "Entregado" },
                    { value: ORDER_STATUS.CANCELED, label: "Cancelado" },
                    { value: ORDER_STATUS.REJECTED, label: "Rechazado" },
                    { value: ORDER_STATUS.RETURNED, label: "Devuelto" },
                  ]}
                  theme={theme}
                />
              </View>

              {/* Date Range Filter */}
              <DateRangeFilter
                fromDate={filters.from_date}
                toDate={filters.to_date}
                onFromDateChange={(value) =>
                  handleFilterChange("from_date", value)
                }
                onToDateChange={(value) => handleFilterChange("to_date", value)}
                theme={theme}
              />

              {/* Payment Status Filter */}
              <View style={styles.filterField}>
                <FilterDropdown
                  label="Estado de Pago"
                  value={filters.payment_status}
                  onChange={(value) =>
                    handleFilterChange("payment_status", value)
                  }
                  options={[
                    { value: PAYMENT_STATUS.PAID, label: "Pagado" },
                    { value: PAYMENT_STATUS.UNPAID, label: "No Pagado" },
                  ]}
                  theme={theme}
                />
              </View>

              {/* Payment Method Filter */}
              <View style={styles.filterField}>
                <FilterDropdown
                  label="Tipo de Pago"
                  value={filters.payment_method}
                  onChange={(value) =>
                    handleFilterChange("payment_method", value)
                  }
                  options={[
                    { value: 1, label: "Contra entrega" },
                    { value: 2, label: "E-Wallet" },
                    { value: 3, label: "PayPal" },
                    { value: POS_PAYMENT_METHOD.CASH, label: "Efectivo (POS)" },
                    { value: POS_PAYMENT_METHOD.CARD, label: "Tarjeta (POS)" },
                    {
                      value: POS_PAYMENT_METHOD.MOBILE_BANKING,
                      label: "Banca Móvil (POS)",
                    },
                    { value: POS_PAYMENT_METHOD.OTHER, label: "Otro (POS)" },
                  ]}
                  theme={theme}
                />
              </View>

              {/* Source Filter */}
              <View style={styles.filterField}>
                <FilterDropdown
                  label="Origen"
                  value={filters.source}
                  onChange={(value) => handleFilterChange("source", value)}
                  options={[
                    { value: SOURCE.WEB, label: "Web" },
                    { value: SOURCE.POS, label: "POS" },
                    { value: SOURCE.APP, label: "App (Kiosk)" },
                  ]}
                  theme={theme}
                />
              </View>
            </View>

            <View style={styles.filterActions}>
              <TouchableOpacity
                style={[styles.searchButton, { backgroundColor: theme.tint }]}
                onPress={handleSearch}
              >
                <Feather
                  name="search"
                  size={18}
                  color={Colors.palette.textWhite}
                />
                <Text style={styles.searchButtonText}>Buscar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.clearButton,
                  { borderColor: theme.icon, backgroundColor: theme.card },
                ]}
                onPress={handleClearFilters}
              >
                <Feather name="x" size={18} color={theme.icon} />
                <Text style={[styles.clearButtonText, { color: theme.icon }]}>
                  Limpiar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Animated.View>

      {/* Overview Metrics */}
      <View style={styles.metricsGrid}>
        <SalesMetricCard
          title="Total de Órdenes"
          value={overview.total_orders?.toString() ?? "0"}
          icon="shopping-cart"
          iconBgColor="#F7F7F7"
          iconColor="#6E7191"
          theme={theme}
        />
        <SalesMetricCard
          title="Ganancias Totales"
          value={overview.total_earnings ?? "Q 0.00"}
          icon="trending-up"
          iconBgColor="#F7F7F7"
          iconColor="#6E7191"
          theme={theme}
        />
        <SalesMetricCard
          title="Descuentos Totales"
          value={overview.total_discounts ?? "Q 0.00"}
          icon="tag"
          iconBgColor="#F7F7F7"
          iconColor="#6E7191"
          theme={theme}
        />
        <SalesMetricCard
          title="Cargos de Envío"
          value={overview.total_delivery_charges ?? "Q 0.00"}
          icon="truck"
          iconBgColor="#F7F7F7"
          iconColor="#6E7191"
          theme={theme}
        />
        <SalesMetricCard
          title="Total Reembolsado"
          value={overview.total_refunded?.toString() ?? "0"}
          icon="rotate-ccw"
          iconBgColor="#FFF0F0"
          iconColor="#DC2626"
          theme={theme}
        />
        <SalesMetricCard
          title="Total Cancelado"
          value={overview.total_cancelled?.toString() ?? "0"}
          icon="x-circle"
          iconBgColor="#F5F5F5"
          iconColor="#6B7280"
          theme={theme}
        />
      </View>

      {/* Table Card */}
      <View
        style={[
          styles.tableCard,
          { backgroundColor: theme.background, borderColor: "#E2E8F0" },
        ]}
      >
        {/* Error Message */}
        {error && (
          <View
            style={[
              styles.errorBanner,
              { backgroundColor: `${errorColor}15`, borderColor: errorColor },
            ]}
          >
            <Text style={[styles.errorText, { color: errorColor }]}>
              {error}
            </Text>
          </View>
        )}

        {/* Data Table */}
        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={theme.tint} />
            <Text style={[styles.loaderText, { color: theme.icon }]}>
              Cargando reporte...
            </Text>
          </View>
        ) : (
          <>
            <DataTable
              columns={tableColumns}
              data={salesData}
              emptyMessage="No hay datos disponibles para este periodo"
              scrollEnabled={false}
            />

            {/* Pagination */}
            {pagination.total > 0 && (
              <View
                style={[
                  styles.paginationContainer,
                  {
                    borderTopColor: theme.border,
                    backgroundColor: theme.cardSecondary,
                  },
                ]}
              >
                <Text style={[styles.paginationText, { color: theme.text }]}>
                  Página {pagination.current_page} de {pagination.last_page} (
                  {pagination.total} registros)
                </Text>
                <View style={styles.paginationButtons}>
                  <TouchableOpacity
                    style={[
                      styles.pageButton,
                      {
                        borderColor: theme.border,
                        backgroundColor: theme.card,
                      },
                      pagination.current_page === 1 &&
                        styles.pageButtonDisabled,
                    ]}
                    onPress={() =>
                      handlePageChange(pagination.current_page - 1)
                    }
                    disabled={pagination.current_page === 1}
                  >
                    <Feather
                      name="chevron-left"
                      size={18}
                      color={
                        pagination.current_page === 1
                          ? `${theme.icon}50`
                          : theme.text
                      }
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.pageButton,
                      {
                        borderColor: theme.border,
                        backgroundColor: theme.card,
                      },
                      pagination.current_page === pagination.last_page &&
                        styles.pageButtonDisabled,
                    ]}
                    onPress={() =>
                      handlePageChange(pagination.current_page + 1)
                    }
                    disabled={pagination.current_page === pagination.last_page}
                  >
                    <Feather
                      name="chevron-right"
                      size={18}
                      color={
                        pagination.current_page === pagination.last_page
                          ? `${theme.icon}50`
                          : theme.text
                      }
                    />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

/**
 * Helper function to get first day of current month
 */
function getFirstDayOfMonth() {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), 1)
    .toISOString()
    .split("T")[0];
}

/**
 * Helper function to get last day of current month
 */
function getLastDayOfMonth() {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
    .toISOString()
    .split("T")[0];
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 20,
    marginBottom: 24,
  },
  controlsBar: {
    marginBottom: 4,
    padding: 24,
  },
  controlsActions: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  filtersSection: {
    marginBottom: 4,
  },
  filtersContent: {
    padding: 24,
    paddingTop: 20,
    marginBottom: 16,
    borderTopWidth: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  tableCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  filtersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 16,
  },
  filterField: {
    flex: 1,
    minWidth: 200,
    gap: 8,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  filterInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  filterActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  searchButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchButtonText: {
    color: Colors.palette.textWhite,
    fontSize: 15,
    fontWeight: "600",
  },
  clearButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  clearButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  errorBanner: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 24,
    marginVertical: 12,
  },
  errorText: {
    fontSize: 13,
    fontWeight: "600",
  },
  loader: {
    padding: 60,
    alignItems: "center",
    gap: 16,
    marginHorizontal: 24,
  },
  loaderText: {
    fontSize: 14,
    fontWeight: "600",
  },
  cellText: {
    fontSize: 15,
    fontWeight: "500",
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderTopWidth: 1,
  },
  paginationText: {
    fontSize: 13,
    fontWeight: "600",
  },
  paginationButtons: {
    flexDirection: "row",
    gap: 8,
  },
  pageButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pageButtonDisabled: {
    opacity: 0.4,
  },
});
