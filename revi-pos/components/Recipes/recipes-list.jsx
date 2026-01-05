import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { DataTable } from "@/components/data-table";
import { SideModal } from "@/components/side-modal";
import { Toast } from "@/components/toast";
import { StatusDropdown, TableLimitDropdown } from "@/components/Recipes";
import { Colors } from "@/constants/theme";
import { usePermissions } from "@/hooks/use-permissions";
import {
  getRecipeList,
  getRecipeDetail,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  getRecipeIngredients,
  addRecipeIngredients,
  deleteRecipeIngredient,
} from "@/services/recipe-service";

// Enums - Based on backend specifications
const RECIPE_STATUS = {
  ACTIVE: 5,
  INACTIVE: 10,
};

/**
 * Recipes List Component
 * Displays recipes data table with filters and actions
 */
export function RecipesList({ theme }) {
  // State
  const [isLoading, setIsLoading] = useState(false);
  const [recipesData, setRecipesData] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  });
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const filterHeight = useRef(new Animated.Value(0)).current;

  // Modals state
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    status: 5,
    unit: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState(null);

  // Toast state
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success",
  });

  // Filters
  const [filters, setFilters] = useState({
    search: "",
    status: null,
  });

  // Ingredients state
  const [activeTab, setActiveTab] = useState("info"); // 'info' or 'ingredients'
  const [ingredients, setIngredients] = useState([]);
  const [loadingIngredients, setLoadingIngredients] = useState(false);
  const [addIngredientModalVisible, setAddIngredientModalVisible] = useState(false);
  const [availableRecipes, setAvailableRecipes] = useState([]);
  const [selectedIngredient, setSelectedIngredient] = useState(null);
  const [ingredientQuantity, setIngredientQuantity] = useState("");
  const [ingredientErrors, setIngredientErrors] = useState({});

  const { can } = usePermissions();
  const errorColor = theme?.error ?? Colors.palette.error;
  const successColor = theme?.success ?? Colors.palette.success;

  const showToast = (message, type = "success") => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ visible: false, message: "", type: "success" });
  };

  /**
   * Fetch recipes data
   */
  const fetchRecipes = useCallback(
    async (page = 1, customFilters = null) => {
      setIsLoading(true);
      setError(null);

      try {
        const filtersToUse = customFilters ?? filters;
        
        // Si hay filtros activos, cargar todas las recetas sin paginación
        const hasActiveFilters = filtersToUse.search || 
                                 (filtersToUse.status !== null && filtersToUse.status !== undefined);
        
        const params = {
          page: hasActiveFilters ? 1 : page,
          per_page: hasActiveFilters ? 1000 : pagination.per_page,
          paginate: hasActiveFilters ? 0 : 1,
        };

        const response = await getRecipeList(params);

        // Handle paginated response structure
        if (response.data?.data || response.data) {
          let allData = response.data?.data || response.data;
          let filteredData = allData;

          // Aplicar filtros en el frontend
          if (filtersToUse.search) {
            filteredData = filteredData.filter((recipe) =>
              recipe.name?.toLowerCase().includes(filtersToUse.search.toLowerCase())
            );
          }

          if (filtersToUse.status !== null && filtersToUse.status !== undefined) {
            filteredData = filteredData.filter(
              (recipe) => Number(recipe.status) === Number(filtersToUse.status)
            );
          }

          setRecipesData(filteredData);
          
          // Si tenemos filtros, mostramos todos los resultados sin paginación
          if (hasActiveFilters) {
            setPagination((prev) => ({
              current_page: 1,
              per_page: prev.per_page,
              total: filteredData.length,
              last_page: 1,
            }));
          } else {
            setPagination({
              current_page: response.data.meta?.current_page ?? 1,
              per_page: response.data.meta?.per_page ?? 10,
              total: response.data.meta?.total ?? 0,
              last_page: response.data.meta?.last_page ?? 1,
            });
          }
        }
      } catch (err) {
        setError("No se pudieron cargar las recetas");
        if (__DEV__) {
          console.error("Error fetching recipes:", err);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [filters, pagination.per_page]
  );

  useEffect(() => {
    fetchRecipes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Handle create recipe
   */
  const handleCreate = () => {
    setModalMode("create");
    setFormData({
      name: "",
      status: 5,
      unit: "",
    });
    setFormErrors({});
    setModalVisible(true);
  };

  /**
   * Handle edit recipe
   */
  const handleEdit = (recipe) => {
    setModalMode("edit");
    setSelectedRecipe(recipe);
    setFormData({
      name: recipe.name || "",
      status: recipe.status ?? 5,
      unit: recipe.unit || "",
    });
    setFormErrors({});
    setModalVisible(true);
  };

  /**
   * Handle view recipe details
   */
  const handleView = async (recipe) => {
    try {
      const response = await getRecipeDetail(recipe.id);
      setSelectedRecipe(response.data?.data || response.data);
      setActiveTab("info"); // Reset to info tab
      setIngredients([]); // Clear ingredients
      setViewModalVisible(true);
    } catch (error) {
      console.error("Error loading recipe details:", error);
      showToast("No se pudo cargar el detalle de la receta", "error");
    }
  };

  /**
   * Handle delete recipe
   */
  const handleDelete = (recipe) => {
    setRecipeToDelete(recipe);
    setDeleteModalVisible(true);
  };

  /**
   * Confirm delete recipe
   */
  const confirmDelete = async () => {
    if (!recipeToDelete) return;

    try {
      await deleteRecipe(recipeToDelete.id);
      showToast("Receta eliminada correctamente", "success");
      fetchRecipes(pagination.current_page);
    } catch (error) {
      console.error("Error deleting recipe:", error);
      showToast("No se pudo eliminar la receta", "error");
    } finally {
      setDeleteModalVisible(false);
      setRecipeToDelete(null);
    }
  };

  /**
   * Validate form
   */
  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "El nombre es requerido";
    }

    if (!formData.status) {
      errors.status = "El estado es requerido";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle submit form (create or update)
   */
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const dataToSend = {
        name: formData.name,
        status: formData.status,
      };

      if (formData.unit) {
        dataToSend.unit = formData.unit;
      }

      if (modalMode === "create") {
        await createRecipe(dataToSend);
        showToast("Receta creada correctamente", "success");
      } else {
        await updateRecipe(selectedRecipe.id, dataToSend);
        showToast("Receta actualizada correctamente", "success");
      }

      setModalVisible(false);
      fetchRecipes(pagination.current_page);
    } catch (error) {
      console.error("Error submitting recipe:", error);
      const errorMessage =
        error.response?.data?.message ||
        (modalMode === "create"
          ? "No se pudo crear la receta"
          : "No se pudo actualizar la receta");
      showToast(errorMessage, "error");
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Update form field
   */
  const updateFormField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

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
    fetchRecipes(1);
  };

  /**
   * Handle clear filters
   */
  const handleClearFilters = () => {
    const clearedFilters = {
      search: "",
      status: null,
    };
    setFilters(clearedFilters);
    // Reset pagination to default
    setPagination((prev) => ({ ...prev, per_page: 10, current_page: 1 }));
    fetchRecipes(1, clearedFilters);
  };

  /**
   * Handle page change
   */
  const handlePageChange = (page) => {
    fetchRecipes(page);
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

      const response = await getRecipeList(params);

      if (response.data?.data) {
        setRecipesData(response.data.data);
        setPagination({
          current_page: response.data.meta?.current_page ?? 1,
          per_page: response.data.meta?.per_page ?? newLimit,
          total: response.data.meta?.total ?? 0,
          last_page: response.data.meta?.last_page ?? 1,
        });
      }
    } catch (err) {
      setError("No se pudieron cargar las recetas");
      if (__DEV__) {
        console.error("Error fetching recipes:", err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Get status pill style
   */
  const getStatusStyle = (status) => {
    const isActive = status === RECIPE_STATUS.ACTIVE;
    return {
      backgroundColor: isActive ? `${successColor}20` : `${errorColor}20`,
      color: isActive ? successColor : errorColor,
    };
  };

  /**
   * Get status label
   */
  const getStatusLabel = (status) => {
    return status === RECIPE_STATUS.ACTIVE ? "Activo" : "Inactivo";
  };

  /**
   * Fetch ingredients for selected recipe
   */
  const fetchIngredients = async () => {
    if (!selectedRecipe) return;

    setLoadingIngredients(true);
    try {
      const response = await getRecipeIngredients(selectedRecipe.id);
      setIngredients(response.data?.data || []);
    } catch (error) {
      console.error("Error loading ingredients:", error);
      showToast("No se pudieron cargar los ingredientes", "error");
    } finally {
      setLoadingIngredients(false);
    }
  };

  /**
   * Load available recipes for ingredient selection
   */
  const loadAvailableRecipes = async () => {
    try {
      const response = await getRecipeList({ per_page: 1000, paginate: 0 });
      const allRecipes = response.data?.data || response.data || [];
      // Filter out the current recipe
      const filtered = allRecipes.filter(r => r.id !== selectedRecipe?.id);
      setAvailableRecipes(filtered);
    } catch (error) {
      console.error("Error loading available recipes:", error);
      showToast("No se pudieron cargar las recetas disponibles", "error");
    }
  };

  /**
   * Handle add ingredient button
   */
  const handleAddIngredient = () => {
    loadAvailableRecipes();
    setSelectedIngredient(null);
    setIngredientQuantity("");
    setIngredientErrors({});
    setAddIngredientModalVisible(true);
  };

  /**
   * Validate ingredient form
   */
  const validateIngredientForm = () => {
    const errors = {};

    if (!selectedIngredient) {
      errors.ingredient = "Debe seleccionar un ingrediente";
    }

    if (!ingredientQuantity || parseFloat(ingredientQuantity) < 0.01) {
      errors.quantity = "La cantidad debe ser mayor a 0.01";
    }

    setIngredientErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Handle submit ingredient
   */
  const handleSubmitIngredient = async () => {
    if (!validateIngredientForm()) return;

    try {
      await addRecipeIngredients({
        recipe_id: selectedRecipe.id,
        ingredients: [
          {
            ingredient_id: selectedIngredient,
            quantity: parseFloat(ingredientQuantity),
          },
        ],
      });
      showToast("Ingrediente agregado correctamente", "success");
      setAddIngredientModalVisible(false);
      fetchIngredients();
    } catch (error) {
      console.error("Error adding ingredient:", error);
      const errorMessage =
        error.response?.data?.message || "No se pudo agregar el ingrediente";
      showToast(errorMessage, "error");
    }
  };

  /**
   * Handle delete ingredient
   */
  const handleDeleteIngredient = async (ingredientId) => {
    try {
      await deleteRecipeIngredient(selectedRecipe.id, ingredientId);
      showToast("Ingrediente eliminado correctamente", "success");
      fetchIngredients();
    } catch (error) {
      console.error("Error deleting ingredient:", error);
      showToast("No se pudo eliminar el ingrediente", "error");
    }
  };

  /**
   * Handle tab change
   */
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "ingredients" && ingredients.length === 0) {
      fetchIngredients();
    }
  };

  /**
   * Table columns configuration
   */
  const tableColumns = [
    { key: "name", label: "Nombre", flex: 2.5 },
    {
      key: "status",
      label: "Estado",
      flex: 1.5,
      render: (item) => {
        const statusStyle = getStatusStyle(item.status);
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
    {
      key: "actions",
      label: "Acciones",
      flex: 1,
      render: (item) => (
        <View style={styles.actionsContainer}>
          {/* Edit button */}
          {can("recipes_edit") && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.editButton,
              ]}
              onPress={(e) => {
                e.stopPropagation();
                handleEdit(item);
              }}
              activeOpacity={0.7}
            >
              <Feather name="edit-2" size={16} color="#15803D" />
            </TouchableOpacity>
          )}

          {/* Delete button */}
          {can("recipes_delete") && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.deleteButton,
              ]}
              onPress={(e) => {
                e.stopPropagation();
                handleDelete(item);
              }}
              activeOpacity={0.7}
            >
              <Feather name="trash-2" size={16} color="#DC2626" />
            </TouchableOpacity>
          )}
        </View>
      ),
    },
  ];

  const animatedHeight = filterHeight.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 300],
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

          {/* Add button */}
          {can("recipes_create") && (
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: theme.tint }]}
              onPress={handleCreate}
              activeOpacity={0.8}
            >
              <Feather
                name="plus"
                size={18}
                color={Colors.palette.textWhite}
              />
              <Text style={styles.addButtonText}>Agregar receta</Text>
            </TouchableOpacity>
          )}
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
              {/* Name Search Filter */}
              <View style={styles.filterField}>
                <Text style={[styles.filterLabel, { color: theme.icon }]}>
                  Nombre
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
                  placeholder="Buscar por nombre"
                  placeholderTextColor={`${theme.icon}88`}
                  value={filters.search}
                  onChangeText={(value) => handleFilterChange("search", value)}
                />
              </View>

              {/* Status Filter */}
              <View style={styles.filterField}>
                <StatusDropdown
                  label="Estado"
                  value={filters.status}
                  onChange={(value) => handleFilterChange("status", value)}
                  options={[
                    { value: RECIPE_STATUS.ACTIVE, label: "Activo" },
                    { value: RECIPE_STATUS.INACTIVE, label: "Inactivo" },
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
              Cargando recetas...
            </Text>
          </View>
        ) : (
          <>
            <DataTable
              columns={tableColumns}
              data={recipesData}
              emptyMessage="No hay recetas disponibles"
              scrollEnabled={false}
              onRowPress={can("recipes_show") ? handleView : undefined}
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

      {/* Create/Edit Modal */}
      <SideModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={modalMode === "create" ? "Crear Receta" : "Editar Receta"}
        theme={theme}
      >
        <View style={styles.formField}>
          <Text style={[styles.formLabel, { color: theme.text }]}>
            Nombre <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={[
              styles.formInput,
              {
                borderColor: formErrors.name ? errorColor : theme.border,
                color: theme.text,
                backgroundColor: theme.card,
              },
            ]}
            placeholder="Nombre de la receta"
            placeholderTextColor={`${theme.icon}88`}
            value={formData.name}
            onChangeText={(value) => updateFormField("name", value)}
          />
          {formErrors.name && (
            <Text style={[styles.errorText, { color: errorColor }]}>
              {formErrors.name}
            </Text>
          )}
        </View>

        <View style={styles.formField}>
          <Text style={[styles.formLabel, { color: theme.text }]}>
            Unidad de Medida
          </Text>
          <TextInput
            style={[
              styles.formInput,
              {
                borderColor: theme.border,
                color: theme.text,
                backgroundColor: theme.card,
              },
            ]}
            placeholder="Ej: gramos, ml, unidades"
            placeholderTextColor={`${theme.icon}88`}
            value={formData.unit}
            onChangeText={(value) => updateFormField("unit", value)}
          />
        </View>

        <View style={styles.formField}>
          <Text style={[styles.formLabel, { color: theme.text }]}>
            Estado <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.radioGroup}>
            <TouchableOpacity
              style={[
                styles.radioOption,
                {
                  borderColor:
                    formData.status === RECIPE_STATUS.ACTIVE
                      ? theme.tint
                      : theme.border,
                  backgroundColor:
                    formData.status === RECIPE_STATUS.ACTIVE
                      ? `${theme.tint}15`
                      : theme.card,
                },
              ]}
              onPress={() => updateFormField("status", RECIPE_STATUS.ACTIVE)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.radioCircle,
                  { borderColor: "#3B82F6" },
                  formData.status === RECIPE_STATUS.ACTIVE &&
                    styles.radioCircleSelected,
                  formData.status === RECIPE_STATUS.ACTIVE && {
                    backgroundColor: theme.tint,
                  },
                ]}
              />
              <Text
                style={[
                  styles.radioLabel,
                  {
                    color:
                      formData.status === RECIPE_STATUS.ACTIVE
                        ? theme.tint
                        : theme.text,
                  },
                ]}
              >
                Activo
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.radioOption,
                {
                  borderColor:
                    formData.status === RECIPE_STATUS.INACTIVE
                      ? theme.tint
                      : theme.border,
                  backgroundColor:
                    formData.status === RECIPE_STATUS.INACTIVE
                      ? `${theme.tint}15`
                      : theme.card,
                },
              ]}
              onPress={() => updateFormField("status", RECIPE_STATUS.INACTIVE)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.radioCircle,
                  { borderColor: "#3B82F6" },
                  formData.status === RECIPE_STATUS.INACTIVE &&
                    styles.radioCircleSelected,
                  formData.status === RECIPE_STATUS.INACTIVE && {
                    backgroundColor: theme.tint,
                  },
                ]}
              />
              <Text
                style={[
                  styles.radioLabel,
                  {
                    color:
                      formData.status === RECIPE_STATUS.INACTIVE
                        ? theme.tint
                        : theme.text,
                  },
                ]}
              >
                Inactivo
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.formActions}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: theme.tint },
              submitting && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.8}
          >
            {submitting ? (
              <ActivityIndicator size="small" color={Colors.palette.textWhite} />
            ) : (
              <Text style={styles.submitButtonText}>
                {modalMode === "create" ? "Crear" : "Guardar"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.cancelButton,
              { borderColor: theme.icon, backgroundColor: theme.card },
            ]}
            onPress={() => setModalVisible(false)}
            disabled={submitting}
            activeOpacity={0.8}
          >
            <Text style={[styles.cancelButtonText, { color: theme.icon }]}>
              Cancelar
            </Text>
          </TouchableOpacity>
        </View>
      </SideModal>

      {/* View Details Modal */}
      <Modal
        visible={viewModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setViewModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setViewModalVisible(false)}
        >
          <View
            style={[
              styles.viewModalContent,
              { backgroundColor: theme.background },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <View
              style={[
                styles.viewModalHeader,
                { borderBottomColor: theme.border },
              ]}
            >
              <Text style={[styles.viewModalTitle, { color: theme.text }]}>
                {selectedRecipe?.name || "Detalle de Receta"}
              </Text>
              <TouchableOpacity onPress={() => setViewModalVisible(false)}>
                <Feather name="x" size={24} color={theme.icon} />
              </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={[styles.tabsContainer, { borderBottomColor: theme.border }]}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "info" && styles.activeTab,
                  activeTab === "info" && { borderBottomColor: "#FF6B35" },
                ]}
                onPress={() => handleTabChange("info")}
              >
                <Feather
                  name="info"
                  size={18}
                  color={activeTab === "info" ? "#FF6B35" : theme.icon}
                  style={styles.tabIcon}
                />
                <Text
                  style={[
                    styles.tabText,
                    { color: activeTab === "info" ? "#FF6B35" : theme.icon },
                  ]}
                >
                  Información
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "ingredients" && styles.activeTab,
                  activeTab === "ingredients" && { borderBottomColor: "#FF6B35" },
                ]}
                onPress={() => handleTabChange("ingredients")}
              >
                <Feather
                  name="list"
                  size={18}
                  color={activeTab === "ingredients" ? "#FF6B35" : theme.icon}
                  style={styles.tabIcon}
                />
                <Text
                  style={[
                    styles.tabText,
                    { color: activeTab === "ingredients" ? "#FF6B35" : theme.icon },
                  ]}
                >
                  Ingredientes
                </Text>
              </TouchableOpacity>
            </View>

            {/* Tab Content */}
            <ScrollView
              style={styles.viewModalBody}
              showsVerticalScrollIndicator={false}
            >
              {activeTab === "info" ? (
                // Information Tab
                <>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.icon }]}>
                      Nombre:
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.text }]}>
                      {selectedRecipe?.name || 'N/A'}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.icon }]}>
                      Unidad:
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.text }]}>
                      {selectedRecipe?.unit || "No especificada"}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.icon }]}>
                      Estado:
                    </Text>
                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor: getStatusStyle(selectedRecipe?.status)
                            .backgroundColor,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: getStatusStyle(selectedRecipe?.status).color },
                        ]}
                      >
                        {getStatusLabel(selectedRecipe?.status)}
                      </Text>
                    </View>
                  </View>
                </>
              ) : (
                // Ingredients Tab
                <View style={styles.ingredientsContainer}>
                  <TouchableOpacity
                    style={[styles.addIngredientButton, { backgroundColor: "#FF6B35" }]}
                    onPress={handleAddIngredient}
                    activeOpacity={0.8}
                  >
                    <Feather name="plus-circle" size={18} color="#fff" />
                    <Text style={styles.addIngredientButtonText}>
                      Agregar Ingredientes
                    </Text>
                  </TouchableOpacity>

                  {loadingIngredients ? (
                    <View style={styles.ingredientsLoader}>
                      <ActivityIndicator size="small" color={theme.tint} />
                      <Text style={[styles.ingredientsLoaderText, { color: theme.icon }]}>
                        Cargando ingredientes...
                      </Text>
                    </View>
                  ) : ingredients.length === 0 ? (
                    <View style={styles.emptyIngredientsContainer}>
                      <Feather name="package" size={48} color={theme.icon + "40"} />
                      <Text style={[styles.emptyIngredientsText, { color: theme.icon }]}>
                        No hay ingredientes agregados
                      </Text>
                    </View>
                  ) : (
                    <>
                      {/* Ingredients Table Header */}
                      <View style={[styles.ingredientsTableHeader, { backgroundColor: theme.cardSecondary }]}>
                        <Text style={[styles.ingredientHeaderCell, styles.ingredientNameHeader, { color: theme.icon }]}>
                          NOMBRE DE INGREDIENTE
                        </Text>
                        <Text style={[styles.ingredientHeaderCell, styles.ingredientQuantityHeader, { color: theme.icon }]}>
                          CANTIDAD
                        </Text>
                        <Text style={[styles.ingredientHeaderCell, styles.ingredientActionHeader, { color: theme.icon }]}>
                          ACCIÓN
                        </Text>
                      </View>

                      {/* Ingredients List */}
                      {ingredients.map((ingredient, index) => (
                        <View
                          key={ingredient.id}
                          style={[
                            styles.ingredientRow,
                            { borderBottomColor: theme.border },
                            index === ingredients.length - 1 && { borderBottomWidth: 0 },
                          ]}
                        >
                          <Text style={[styles.ingredientCell, styles.ingredientNameCell, { color: theme.text }]}>
                            {ingredient.name}
                          </Text>
                          <Text style={[styles.ingredientCell, styles.ingredientQuantityCell, { color: theme.text }]}>
                            {ingredient.pivot?.quantity || ingredient.quantity}
                          </Text>
                          <View style={[styles.ingredientCell, styles.ingredientActionCell]}>
                            <TouchableOpacity
                              style={[styles.deleteIngredientButton, { backgroundColor: "#FFEBEE" }]}
                              onPress={() => handleDeleteIngredient(ingredient.ingredient_id || ingredient.id)}
                              activeOpacity={0.7}
                            >
                              <Feather name="trash-2" size={16} color="#F44336" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))}
                    </>
                  )}
                </View>
              )}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* Add Ingredient Modal */}
      <Modal
        visible={addIngredientModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddIngredientModalVisible(false)}
      >
        <View style={styles.deleteModalOverlay}>
          <View
            style={[
              styles.addIngredientModalContent,
              { backgroundColor: theme.background },
            ]}
          >
            <View style={[styles.addIngredientModalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.addIngredientModalTitle, { color: theme.text }]}>
                Agregar Ingrediente
              </Text>
              <TouchableOpacity onPress={() => setAddIngredientModalVisible(false)}>
                <Feather name="x" size={24} color={theme.icon} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.addIngredientModalBody}>
              {/* Ingredient Selection */}
              <View style={styles.ingredientFormGroup}>
                <Text style={[styles.ingredientFormLabel, { color: theme.text }]}>
                  Ingrediente *
                </Text>
                <View style={[styles.ingredientPickerContainer, { borderColor: ingredientErrors.ingredient ? errorColor : theme.border, backgroundColor: theme.card }]}>
                  <ScrollView style={styles.ingredientPicker} nestedScrollEnabled>
                    {availableRecipes.map((recipe) => (
                      <TouchableOpacity
                        key={recipe.id}
                        style={[
                          styles.ingredientOption,
                          selectedIngredient === recipe.id && { backgroundColor: `${theme.tint}20` },
                          { borderBottomColor: theme.border },
                        ]}
                        onPress={() => {
                          setSelectedIngredient(recipe.id);
                          if (ingredientErrors.ingredient) {
                            setIngredientErrors((prev) => ({ ...prev, ingredient: null }));
                          }
                        }}
                      >
                        <Text style={[styles.ingredientOptionText, { color: theme.text }]}>
                          {recipe.name}
                        </Text>
                        {selectedIngredient === recipe.id && (
                          <Feather name="check" size={18} color={theme.tint} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                {ingredientErrors.ingredient && (
                  <Text style={[styles.ingredientErrorText, { color: errorColor }]}>
                    {ingredientErrors.ingredient}
                  </Text>
                )}
              </View>

              {/* Quantity Input */}
              <View style={styles.ingredientFormGroup}>
                <Text style={[styles.ingredientFormLabel, { color: theme.text }]}>
                  Cantidad *
                </Text>
                <TextInput
                  style={[
                    styles.ingredientInput,
                    { 
                      borderColor: ingredientErrors.quantity ? errorColor : theme.border,
                      backgroundColor: theme.card,
                      color: theme.text 
                    },
                  ]}
                  value={ingredientQuantity}
                  onChangeText={(value) => {
                    setIngredientQuantity(value);
                    if (ingredientErrors.quantity) {
                      setIngredientErrors((prev) => ({ ...prev, quantity: null }));
                    }
                  }}
                  placeholder="Ej: 1.5"
                  placeholderTextColor={theme.icon + "80"}
                  keyboardType="decimal-pad"
                />
                {ingredientErrors.quantity && (
                  <Text style={[styles.ingredientErrorText, { color: errorColor }]}>
                    {ingredientErrors.quantity}
                  </Text>
                )}
              </View>
            </ScrollView>

            <View style={styles.addIngredientModalActions}>
              <TouchableOpacity
                style={[styles.addIngredientSubmitButton, { backgroundColor: "#FF6B35" }]}
                onPress={handleSubmitIngredient}
                activeOpacity={0.8}
              >
                <Text style={styles.addIngredientSubmitButtonText}>Agregar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.addIngredientCancelButton,
                  { borderColor: theme.border, backgroundColor: theme.card },
                ]}
                onPress={() => setAddIngredientModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={[styles.addIngredientCancelButtonText, { color: theme.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.deleteModalOverlay}>
          <View
            style={[
              styles.deleteModalContent,
              { backgroundColor: theme.background },
            ]}
          >
            <View style={styles.deleteModalHeader}>
              <View
                style={[
                  styles.deleteIcon,
                  { backgroundColor: `${errorColor}20` },
                ]}
              >
                <Feather name="trash-2" size={24} color={errorColor} />
              </View>
              <Text style={[styles.deleteModalTitle, { color: theme.text }]}>
                Eliminar Receta
              </Text>
              <Text style={[styles.deleteModalMessage, { color: theme.icon }]}>
                ¿Estás seguro de que deseas eliminar la receta &quot;
                {recipeToDelete?.name}&quot;? Esta acción no se puede deshacer.
              </Text>
            </View>

            <View style={styles.deleteModalActions}>
              <TouchableOpacity
                style={[
                  styles.deleteConfirmButton,
                  { backgroundColor: errorColor },
                ]}
                onPress={confirmDelete}
                activeOpacity={0.8}
              >
                <Text style={styles.deleteConfirmButtonText}>Eliminar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deleteCancelButton,
                  { borderColor: theme.border, backgroundColor: theme.card },
                ]}
                onPress={() => setDeleteModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.deleteCancelButtonText, { color: theme.text }]}
                >
                  Cancelar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Toast Notification */}
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={hideToast}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  controlsBar: {
    marginBottom: 4,
    padding: 24,
  },
  controlsActions: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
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
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginLeft: "auto",
  },
  addButtonText: {
    color: Colors.palette.textWhite,
    fontSize: 14,
    fontWeight: "600",
  },
  filtersSection: {
    marginBottom: 24,
  },
  filtersContent: {
    padding: 24,
    borderTopWidth: 1,
    borderRadius: 16,
  },
  filtersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },
  filterField: {
    flex: 1,
    minWidth: 200,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  filterInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
  },
  filterActions: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "flex-end",
  },
  searchButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchButtonText: {
    color: Colors.palette.textWhite,
    fontSize: 14,
    fontWeight: "600",
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  tableCard: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
  },
  errorBanner: {
    padding: 16,
    borderLeftWidth: 4,
    margin: 16,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    fontWeight: "500",
  },
  loader: {
    padding: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  loaderText: {
    marginTop: 16,
    fontSize: 14,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  cellText: {
    fontSize: 14,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  viewButton: {
    backgroundColor: "#F0F9FF",
  },
  editButton: {
    backgroundColor: "#E8F5E9",
  },
  deleteButton: {
    backgroundColor: "#FFEBEE",
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderTopWidth: 1,
  },
  paginationText: {
    fontSize: 14,
    fontWeight: "500",
  },
  paginationButtons: {
    flexDirection: "row",
    gap: 8,
  },
  pageButton: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  pageButtonDisabled: {
    opacity: 0.5,
  },
  // Form styles
  formField: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  required: {
    color: "#DC2626",
  },
  formInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
  },
  radioGroup: {
    flexDirection: "row",
    gap: 12,
  },
  radioOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#3B82F6",
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#3B82F6",
  },
  radioCircleSelected: {
    borderWidth: 6,
  },
  radioLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  formActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  submitButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: Colors.palette.textWhite,
    fontSize: 16,
    fontWeight: "700",
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  // View modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  viewModalContent: {
    width: "92%",
    maxWidth: 700,
    maxHeight: "85%",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  viewModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 1,
  },
  viewModalTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  viewModalBody: {
    padding: 20,
  },
  detailRow: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  // Delete modal styles
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteModalContent: {
    width: "90%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  deleteModalHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  deleteIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  deleteModalMessage: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  deleteModalActions: {
    gap: 12,
  },
  deleteConfirmButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  deleteConfirmButtonText: {
    color: Colors.palette.textWhite,
    fontSize: 16,
    fontWeight: "700",
  },
  deleteCancelButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  deleteCancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  // Tabs styles
  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    marginTop: 8,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabIcon: {
    marginRight: 4,
  },
  tabText: {
    fontSize: 15,
    fontWeight: "600",
  },
  // Ingredients styles
  ingredientsContainer: {
    paddingTop: 16,
  },
  addIngredientButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
    marginBottom: 20,
  },
  addIngredientButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  ingredientsLoader: {
    paddingVertical: 32,
    alignItems: "center",
    gap: 12,
  },
  ingredientsLoaderText: {
    fontSize: 14,
  },
  emptyIngredientsContainer: {
    paddingVertical: 48,
    alignItems: "center",
    gap: 12,
  },
  emptyIngredientsText: {
    fontSize: 15,
    textAlign: "center",
  },
  ingredientsTableHeader: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  ingredientHeaderCell: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  ingredientNameHeader: {
    flex: 3,
  },
  ingredientQuantityHeader: {
    flex: 1.5,
    textAlign: "center",
  },
  ingredientActionHeader: {
    flex: 1,
    textAlign: "center",
  },
  ingredientRow: {
    flexDirection: "row",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    alignItems: "center",
  },
  ingredientCell: {
    fontSize: 14,
  },
  ingredientNameCell: {
    flex: 3,
  },
  ingredientQuantityCell: {
    flex: 1.5,
    textAlign: "center",
  },
  ingredientActionCell: {
    flex: 1,
    alignItems: "center",
  },
  deleteIngredientButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  // Add Ingredient Modal styles
  addIngredientModalContent: {
    width: "90%",
    maxWidth: 500,
    maxHeight: "80%",
    borderRadius: 16,
    overflow: "hidden",
  },
  addIngredientModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  addIngredientModalTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  addIngredientModalBody: {
    padding: 20,
  },
  ingredientFormGroup: {
    marginBottom: 20,
  },
  ingredientFormLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  ingredientPickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    maxHeight: 200,
    overflow: "hidden",
  },
  ingredientPicker: {
    maxHeight: 200,
  },
  ingredientOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  ingredientOptionText: {
    fontSize: 14,
  },
  ingredientInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  ingredientErrorText: {
    fontSize: 12,
    marginTop: 4,
  },
  addIngredientModalActions: {
    flexDirection: "row",
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  addIngredientSubmitButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  addIngredientSubmitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  addIngredientCancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  addIngredientCancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
