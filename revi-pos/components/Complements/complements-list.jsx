import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import {
  ComplementFormModal,
  FilterDropdown,
  TableLimitDropdown,
} from "@/components/Complements";
import { DataTable } from "@/components/data-table";
import { ProtectedAction } from "@/components/protected-action";
import { Colors } from "@/constants/theme";
import { usePermissions } from "@/hooks/use-permissions";
import { getAddOnCategories } from "@/services/add-on-category-service";
import {
  deleteComplement,
  getComplements,
} from "@/services/complement-service";

// Status Enum
const STATUS = {
  ACTIVE: 5,
  INACTIVE: 10,
};

const STATUS_LABELS = {
  5: "Activo",
  10: "Inactivo",
};

/**
 * Complements List Component
 * Displays list of complements with filters and CRUD operations
 */
export function ComplementsList({ theme }) {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const { can } = usePermissions();

  // State
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [complementsData, setComplementsData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  });
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingComplement, setEditingComplement] = useState(null);
  const filterHeight = useRef(new Animated.Value(0)).current;

  // Filters
  const [filters, setFilters] = useState({
    name: "",
    price: "",
    category_id: null,
    status: null,
  });

  const errorColor = theme?.error ?? Colors.palette.error;
  const successColor = theme?.success ?? Colors.palette.success;

  // Load categories on mount
  useEffect(() => {
    loadCategories();
  }, []);

  // Load complements on mount and when filters change
  useEffect(() => {
    loadComplements();
  }, [pagination.current_page, pagination.per_page]);

  const loadCategories = async () => {
    try {
      const response = await getAddOnCategories();
      setCategories(response.data || []);
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  };

  const loadComplements = async (resetPage = false, customFilters = null) => {
    try {
      setIsLoading(true);
      setError(null);

      // Use custom filters if provided, otherwise use current filters state
      const currentFilters = customFilters !== null ? customFilters : filters;

      const params = {
        page: resetPage ? 1 : pagination.current_page,
        per_page: pagination.per_page,
        paginate: 1,
        order_column: "id",
        order_type: "desc",
      };

      // Add filters if present
      if (currentFilters.name) params.name = currentFilters.name;
      if (currentFilters.price) params.price = parseFloat(currentFilters.price);
      if (currentFilters.category_id)
        params.category_id = currentFilters.category_id;
      if (currentFilters.status !== null) params.status = currentFilters.status;

      const response = await getComplements(params);

      setComplementsData(response.data?.data || []);
      setPagination({
        current_page: response.data?.meta?.current_page || 1,
        per_page: response.data?.meta?.per_page || 10,
        total: response.data?.meta?.total || 0,
        last_page: response.data?.meta?.last_page || 1,
      });
    } catch (err) {
      setError("Error al cargar complementos");
      console.error("Error loading complements:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, current_page: 1 }));
    loadComplements(true);
    toggleFilters();
  };

  const handleClearFilters = () => {
    // Create cleared filters object locally
    const clearedFilters = {
      name: "",
      price: "",
      category_id: null,
      status: null,
    };

    // Update state with cleared filters
    setFilters(clearedFilters);
    setPagination((prev) => ({ ...prev, current_page: 1 }));

    // Pass cleared filters directly to avoid stale closure issue
    loadComplements(true, clearedFilters);
  };

  const toggleFilters = () => {
    const toValue = showFilters ? 0 : 1;
    setShowFilters(!showFilters);

    Animated.timing(filterHeight, {
      toValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const handleLimitChange = (newLimit) => {
    setPagination((prev) => ({
      ...prev,
      per_page: newLimit,
      current_page: 1,
    }));
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, current_page: newPage }));
  };

  const handleCreate = () => {
    if (!can("complements") && !can("/complements")) {
      Alert.alert("Sin permisos", "No tienes permiso para gestionar complementos");
      return;
    }
    setEditingComplement(null);
    setShowFormModal(true);
  };

  const handleView = (item) => {
    if (!can("complements") && !can("/complements")) {
      Alert.alert("Sin permisos", "No tienes permiso para gestionar complementos");
      return;
    }
    router.push(`/(drawer)/complements/${item.id}`);
  };

  const handleEdit = (complement) => {
    if (!can("complements") && !can("/complements")) {
      Alert.alert("Sin permisos", "No tienes permiso para gestionar complementos");
      return;
    }
    setEditingComplement(complement);
    setShowFormModal(true);
  };

  const handleDelete = (id) => {
    if (!can("complements") && !can("/complements")) {
      Alert.alert("Sin permisos", "No tienes permiso para gestionar complementos");
      return;
    }

    Alert.alert(
      "Eliminar Complemento",
      "¿Estás seguro de que deseas eliminar este complemento?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              setIsLoading(true);
              await deleteComplement(id);
              loadComplements();
              Alert.alert("Éxito", "Complemento eliminado correctamente");
            } catch (err) {
              Alert.alert("Error", "No se pudo eliminar el complemento");
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleFormClose = (shouldRefresh = false) => {
    setShowFormModal(false);
    setEditingComplement(null);
    if (shouldRefresh) {
      loadComplements();
    }
  };

  // Table columns
  const columns = [
    {
      key: "name",
      label: "Nombre",
      flex: 2,
      render: (item) => (
        <View style={styles.nameCell}>
          <View
            style={[
              styles.iconPlaceholder,
              { backgroundColor: theme.cardSecondary },
            ]}
          >
            <Feather name="package" size={16} color={theme.icon} />
          </View>
          <Text
            style={[styles.nameText, { color: theme.text }]}
            numberOfLines={1}
          >
            {item.name}
          </Text>
        </View>
      ),
    },
    {
      key: "categories",
      label: "Categorías",
      flex: 2,
      render: (item) => (
        <View style={styles.categoriesCell}>
          {item.categories && item.categories.length > 0 ? (
            item.categories.map((cat, index) => (
              <View
                key={cat.id}
                style={[
                  styles.categoryBadge,
                  { backgroundColor: `${theme.tint}20` },
                ]}
              >
                <Text
                  style={[styles.categoryText, { color: theme.tint }]}
                  numberOfLines={1}
                >
                  {cat.name}
                </Text>
              </View>
            ))
          ) : (
            <Text style={[styles.emptyText, { color: theme.icon }]}>
              Sin categoría
            </Text>
          )}
        </View>
      ),
    },
    {
      key: "price",
      label: "Precio",
      flex: 1,
      render: (item) => (
        <Text style={[styles.priceText, { color: theme.tint }]}>
          Q{parseFloat(item.price || 0).toFixed(2)}
        </Text>
      ),
    },
    {
      key: "status",
      label: "Estado",
      flex: 1,
      render: (item) => (
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                item.status === STATUS.ACTIVE
                  ? `${successColor}20`
                  : `${errorColor}20`,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color:
                  item.status === STATUS.ACTIVE ? successColor : errorColor,
              },
            ]}
          >
            {STATUS_LABELS[item.status] || "Desconocido"}
          </Text>
        </View>
      ),
    },
    {
      key: "actions",
      label: "Acciones",
      flex: 1,
      render: (item) => (
        <View style={styles.actionsCell}>
          <ProtectedAction permission={["complements", "/complements"]}>
            <TouchableOpacity
              onPress={() => handleView(item)}
              style={[
                styles.actionButton,
                { backgroundColor: `${theme.icon}20` },
              ]}
              activeOpacity={0.7}
            >
              <Feather name="eye" size={16} color={theme.icon} />
            </TouchableOpacity>
          </ProtectedAction>
          <ProtectedAction permission={["complements", "/complements"]}>
            <TouchableOpacity
              onPress={() => handleEdit(item)}
              style={[
                styles.actionButton,
                { backgroundColor: `${theme.tint}20` },
              ]}
              activeOpacity={0.7}
            >
              <Feather name="edit-2" size={16} color={theme.tint} />
            </TouchableOpacity>
          </ProtectedAction>
          <ProtectedAction permission={["complements", "/complements"]}>
            <TouchableOpacity
              onPress={() => handleDelete(item.id)}
              style={[
                styles.actionButton,
                { backgroundColor: `${errorColor}20` },
              ]}
              activeOpacity={0.7}
            >
              <Feather name="trash-2" size={16} color={errorColor} />
            </TouchableOpacity>
          </ProtectedAction>
        </View>
      ),
    },
  ];

  const animatedHeight = filterHeight.interpolate({
    inputRange: [0, 1],
    outputRange: [0, isLandscape ? 230 : 275],
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.titleSection}>
          <Text style={[styles.title, { color: theme.text }]}>
            Complementos
          </Text>
        </View>

        {/* Controls Bar */}
        <View style={styles.controlsBar}>
          <View style={styles.controlsActions}>
            <TableLimitDropdown
              value={pagination.per_page}
              onChange={handleLimitChange}
              theme={theme}
            />

            <TouchableOpacity
              onPress={toggleFilters}
              style={[
                styles.filterButton,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
              activeOpacity={0.8}
            >
              <Feather name="filter" size={18} color={theme.text} />
              <Text style={[styles.filterButtonText, { color: theme.text }]}>
                Filtros
              </Text>
            </TouchableOpacity>

            <ProtectedAction permission={["complements", "/complements"]}>
              <TouchableOpacity
                onPress={handleCreate}
                style={[styles.createButton, { backgroundColor: theme.tint }]}
                activeOpacity={0.8}
              >
                <Feather name="plus" size={18} color="#FFFFFF" />
                <Text style={styles.createButtonText}>Crear</Text>
              </TouchableOpacity>
            </ProtectedAction>
          </View>
        </View>

        {/* Filters Section */}
        <Animated.View
          style={[
            styles.filtersContainer,
            { height: animatedHeight, overflow: "hidden" },
          ]}
        >
          <View
            style={[
              styles.filtersContent,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            {/* Grid de filtros */}
            <View style={styles.filtersGrid}>
              <View style={styles.filterGridItem}>
                <Text style={[styles.filterLabel, { color: theme.icon }]}>
                  Nombre
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                  placeholder="Buscar por nombre"
                  placeholderTextColor={theme.icon}
                  value={filters.name}
                  onChangeText={(text) =>
                    setFilters((prev) => ({ ...prev, name: text }))
                  }
                />
              </View>

              <View style={styles.filterGridItem}>
                <Text style={[styles.filterLabel, { color: theme.icon }]}>
                  Precio
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                  placeholder="0.00"
                  placeholderTextColor={theme.icon}
                  value={filters.price}
                  onChangeText={(text) =>
                    setFilters((prev) => ({ ...prev, price: text }))
                  }
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={styles.filterGridItem}>
                <FilterDropdown
                  label="Categoría"
                  options={categories}
                  selectedValue={filters.category_id}
                  onSelect={(value) =>
                    setFilters((prev) => ({ ...prev, category_id: value }))
                  }
                  theme={theme}
                  labelKey="name"
                  valueKey="id"
                />
              </View>

              <View style={styles.filterGridItem}>
                <FilterDropdown
                  label="Estado"
                  options={[
                    { id: STATUS.ACTIVE, name: "Activo" },
                    { id: STATUS.INACTIVE, name: "Inactivo" },
                  ]}
                  selectedValue={filters.status}
                  onSelect={(value) =>
                    setFilters((prev) => ({ ...prev, status: value }))
                  }
                  theme={theme}
                  labelKey="name"
                  valueKey="id"
                />
              </View>
            </View>

            {/* Botones de acción */}
            <View style={styles.filterActions}>
              <TouchableOpacity
                onPress={handleSearch}
                style={[styles.searchButton, { backgroundColor: theme.tint }]}
                activeOpacity={0.8}
              >
                <Feather name="search" size={18} color="#FFFFFF" />
                <Text style={styles.searchButtonText}>Buscar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleClearFilters}
                style={[
                  styles.clearButton,
                  { backgroundColor: theme.card, borderColor: theme.border },
                ]}
                activeOpacity={0.8}
              >
                <Feather name="x" size={18} color={theme.text} />
                <Text style={[styles.clearButtonText, { color: theme.text }]}>
                  Limpiar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        {/* Error Message */}
        {error && (
          <View
            style={[
              styles.errorContainer,
              { backgroundColor: `${errorColor}20` },
            ]}
          >
            <Feather name="alert-circle" size={20} color={errorColor} />
            <Text style={[styles.errorText, { color: errorColor }]}>
              {error}
            </Text>
          </View>
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.tint} />
          </View>
        )}

        {/* Data Table */}
        {!isLoading && (
          <View style={styles.tableContainer}>
            <DataTable
              columns={columns}
              data={complementsData}
              emptyMessage="No se encontraron complementos"
            />
          </View>
        )}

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
                  { borderColor: theme.border, backgroundColor: theme.card },
                  pagination.current_page === 1 && styles.pageButtonDisabled,
                ]}
                onPress={() => handlePageChange(pagination.current_page - 1)}
                disabled={pagination.current_page === 1}
                activeOpacity={0.8}
              >
                <Feather
                  name="chevron-left"
                  size={20}
                  color={
                    pagination.current_page === 1 ? theme.icon : theme.text
                  }
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.pageButton,
                  { borderColor: theme.border, backgroundColor: theme.card },
                  pagination.current_page === pagination.last_page &&
                    styles.pageButtonDisabled,
                ]}
                onPress={() => handlePageChange(pagination.current_page + 1)}
                disabled={pagination.current_page === pagination.last_page}
                activeOpacity={0.8}
              >
                <Feather
                  name="chevron-right"
                  size={20}
                  color={
                    pagination.current_page === pagination.last_page
                      ? theme.icon
                      : theme.text
                  }
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Form Modal */}
      <ComplementFormModal
        visible={showFormModal}
        complement={editingComplement}
        categories={categories}
        theme={theme}
        onClose={handleFormClose}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  titleSection: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  controlsBar: {
    marginBottom: 16,
  },
  controlsActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    justifyContent: "flex-end",
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  createButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  filtersContainer: {
    marginBottom: 4,
  },
  filtersContent: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  filtersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 12,
  },
  filterGridItem: {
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
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  filterActions: {
    flexDirection: "row",
    gap: 12,
  },
  searchButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  searchButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  clearButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  clearButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: "center",
  },
  tableContainer: {
    marginBottom: 16,
  },
  nameCell: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconPlaceholder: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  nameText: {
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
  },
  categoriesCell: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  categoryBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 14,
  },
  priceText: {
    fontSize: 15,
    fontWeight: "600",
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  actionsCell: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: 14,
    fontWeight: "500",
  },
  paginationButtons: {
    flexDirection: "row",
    gap: 12,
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
    opacity: 0.5,
  },
});
