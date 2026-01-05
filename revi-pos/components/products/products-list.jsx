import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Pagination } from "@/components/common/Pagination";
import { TableLimitDropdown } from "@/components/Complements/table-limit-dropdown";
import { DataTable } from "@/components/data-table";
import { ActiveFilters } from "@/components/products/ActiveFilters";
import { FilterModal } from "@/components/products/FilterModal";
import { ProductForm } from "@/components/products/ProductForm";
import { ProductRow } from "@/components/products/ProductRow";
import { ProtectedAction } from "@/components/protected-action";
import { Toast } from "@/components/toast";

import { useCategories } from "@/hooks/use-categories";
import { useTaxes } from "@/hooks/use-taxes";

import {
  FEATURED_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
} from "@/constants/product";

import {
  deleteProduct,
  getProductList,
} from "@/services/product-service";

import { styles } from "@/components/styles/products/products-list.styles";

export function ProductsList({ theme }) {
  const router = useRouter();

  const { categoryOptions, getCategoryName } = useCategories();
  const { taxOptions } = useTaxes();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  });

  const [filters, setFilters] = useState({
    name: "",
    price: "",
    category_id: null,
    product_type: null,
    is_featured: null,
    tax_id: null,
    status: null,
  });

  const [tempFilters, setTempFilters] = useState({ ...filters });
  const [isLoading, setIsLoading] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success",
  });

  // ---------- Load products ----------
  const loadProducts = useCallback(async () => {
    try {
      setIsLoading(true);

      const params = {
        paginate: 1,
        page: pagination.current_page,
        per_page: pagination.per_page,
        name: filters.name || undefined,
        status: filters.status || undefined,
        category_id: filters.category_id || undefined,
        product_type: filters.product_type || undefined,
        is_featured: filters.is_featured ?? undefined,
        tax: filters.tax || undefined,
        order_column: "id",
        order_type: "desc",
      };

      const res = await getProductList(params);
      const data = res?.data?.data || [];
      const meta = res?.data?.meta || {};

      setProducts(data);
      setPagination((p) => ({
        ...p,
        total: meta.total || data.length,
        last_page: meta.last_page || 1,
      }));
    } catch (e) {
      console.error("Error loading products:", e);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.current_page, pagination.per_page, filters]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // ---------- Handlers ----------
  const handleCreate = () => {
    setSelectedProduct(null);
    setShowFormModal(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setShowFormModal(true);
  };

  const handleView = (product) => {
    router.push(`/(drawer)/products/${product.id}`);
  };

  const handleDelete = (id) => {
    Alert.alert(
      "Eliminar Producto",
      "¿Seguro que deseas eliminar este producto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProduct(id);
              setToast({
                visible: true,
                message: "Producto eliminado correctamente",
                type: "success",
              });
              loadProducts();
            } catch {
              setToast({
                visible: true,
                message: "Error al eliminar producto",
                type: "error",
              });
            }
          },
        },
      ]
    );
  };

  const handleFilterApply = () => {
    setFilters({ ...tempFilters });
    setPagination((p) => ({ ...p, current_page: 1 }));
    setShowFilterModal(false);
  };

  const handleFilterClear = () => {
    const cleared = {
      name: "",
      price: "",
      category_id: null,
      product_type: null,
      is_featured: null,
      tax_id: null,
      status: null,
    };
    setTempFilters(cleared);
    setFilters(cleared);
    setPagination((p) => ({ ...p, current_page: 1 }));
    setShowFilterModal(false);
  };

  const handleOpenFilterModal = () => {
    setTempFilters({ ...filters });
    setShowFilterModal(true);
  };

  const handlePageChange = (page) =>
    setPagination((p) => ({ ...p, current_page: page }));

  const handleLimitChange = (limit) =>
    setPagination((p) => ({ ...p, per_page: limit, current_page: 1 }));

  const removeFilter = (key) => {
    setFilters((prev) => ({
      ...prev,
      [key]: key === "name" || key === "price" ? "" : null,
    }));
    setPagination((p) => ({ ...p, current_page: 1 }));
  };

  // ---------- Helpers ----------
  const getProductTypeName = (value) => {
    const type = PRODUCT_TYPE_OPTIONS.find((t) => t.value === value);
    return type?.label || "";
  };

  const getFeaturedName = (value) => {
    const opt = FEATURED_OPTIONS.find((o) => o.value === value);
    return opt?.label || "";
  };

  const getTaxName = (value) => {
    const tax = taxOptions.find((t) => t.value === value);
    return tax?.label || "";
  };

  // ---------- Columns ----------
  const columns = [
    {
      key: "name",
      label: "NOMBRE",
      flex: 2,
      render: (item) => (
        <Text style={[styles.cellText, { color: theme.text }]}>
          {item.name}
        </Text>
      ),
    },
    {
      key: "category_name",
      label: "CATEGORÍA",
      flex: 1.5,
      render: (item) => (
        <Text style={[styles.cellText, { color: theme.icon }]}>
          {item.category_name || "Sin categoría"}
        </Text>
      ),
    },
    {
      key: "currency_price",
      label: "PRECIO",
      flex: 1,
      render: (item) => (
        <Text style={[styles.cellText, { color: theme.text }]}>
          {item.currency_price}
        </Text>
      ),
    },
    {
      key: "status",
      label: "ESTADO",
      flex: 1,
      render: (item) => (
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                item.status === 5 ? "#D1FAE5" : "#FEE2E2",
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color: item.status === 5 ? "#059669" : "#DC2626",
              },
            ]}
          >
            {STATUS_LABELS[item.status]}
          </Text>
        </View>
      ),
    },
    {
      key: "actions",
      label: "ACCIÓN",
      flex: 1,
      render: (item) => (
        <ProductRow
          theme={theme}
          product={item}
          onView={() => handleView(item)}
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Breadcrumb */}
      <View style={styles.breadcrumbContainer}>
        <Text style={[styles.breadcrumb, { color: theme.icon }]}>
          <Text style={[styles.title, { color: theme.text }]}>Productos</Text>
          </Text>
      </View>

      {/* Card */}
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <View style={styles.headerActions}>
            <TableLimitDropdown
              value={pagination.per_page}
              onChange={handleLimitChange}
              theme={theme}
            />

            <TouchableOpacity
              style={[styles.actionButton, { borderColor: theme.border }]}
              onPress={handleOpenFilterModal}
              activeOpacity={0.7}
            >
              <Feather name="filter" size={16} color="#FF6B6B" />
              <Text style={[styles.actionButtonText, { color: theme.text }]}>
                Filtrar
              </Text>
              <Feather name="chevron-down" size={16} color={theme.icon} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { borderColor: theme.border }]}
              activeOpacity={0.7} 
            >
              <Feather name="download" size={16} color="#FF6B6B" />
              <Text style={[styles.actionButtonText, { color: theme.text }]}>
                Exportar
                </Text>
              <Feather name="chevron-down" size={16} color={theme.icon} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { borderColor: theme.border }]}
              activeOpacity={0.7}
            >
              <Feather name="upload" size={16} color="#FF6B6B" />
              <Text style={[styles.actionButtonText, { color: theme.text }]}>
                Importar
                </Text>
              <Feather name="chevron-down" size={16} color={theme.icon} />
            </TouchableOpacity>

            <ProtectedAction permission={["items", "items_create"]}>
              <TouchableOpacity
                onPress={handleCreate}
                style={styles.createButton}
                activeOpacity={0.7}
              >
                <Feather name="plus-circle" size={18} color="#FFF" />
                <Text style={styles.createText}>Agregar Producto</Text>
              </TouchableOpacity>
            </ProtectedAction>
          </View>
        </View>

        {/* Active filters */}
        <ActiveFilters
          filters={filters}
          theme={theme}
          onRemoveFilter={removeFilter}
          onClearAll={handleFilterClear}
          getCategoryName={getCategoryName}
          getProductTypeName={getProductTypeName}
          getFeaturedName={getFeaturedName}
          getTaxName={getTaxName}
          statusLabels={STATUS_LABELS}
        />

        {/* Table */}
        <ScrollView style={styles.tableScroll}>
          {isLoading ? (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color="#FF6B6B" />
            </View>
          ) : (
            <DataTable
              columns={columns}
              data={products}
              emptyMessage="No se encontraron productos"
              onRowPress={handleView}
            />
          )}
        </ScrollView>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: theme.border }]}>
          <Text style={[styles.footerText, { color: theme.icon }]}>
            Mostrando de{" "}
            {(pagination.current_page - 1) * pagination.per_page + 1} a{" "}
            {Math.min(
              pagination.current_page * pagination.per_page,
              pagination.total
            )}{" "}
            de {pagination.total} entradas
          </Text>

          <Pagination
            page={pagination.current_page}
            totalPages={pagination.last_page}
            totalItems={pagination.total}
            onPageChange={handlePageChange}
            theme={theme}
          />
        </View>
      </View>

      {/* Filter modal */}
      <FilterModal
        visible={showFilterModal}
        tempFilters={tempFilters}
        setTempFilters={setTempFilters}
        onApply={handleFilterApply}
        onClear={handleFilterClear}
        onClose={() => setShowFilterModal(false)}
        categoryOptions={categoryOptions}
        productTypes={PRODUCT_TYPE_OPTIONS}
        taxOptions={taxOptions}
        featuredOptions={FEATURED_OPTIONS}
        statusOptions={STATUS_OPTIONS}
        theme={theme}
      />

      {/* Product modal */}
      <ProductForm
        visible={showFormModal}
        product={selectedProduct}
        theme={theme}
        onClose={(refresh) => {
          setShowFormModal(false);
          if (refresh) loadProducts();
        }}
      />

      {/* Toast */}
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />
    </View>
  );
}
