// components/products/detail/RecipesTab.jsx
import { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";

import { DataTable } from "@/components/data-table";
import { AddRecipesModal } from "./AddRecipesModal";
import {
  getProductRecipes,
  deleteRecipeFromProduct,
} from "@/services/product-service";

export function RecipesTab({ product, theme, onRefresh }) {
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadRecipes();
  }, [product?.id]);

  const loadRecipes = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await getProductRecipes(product.id);
      const recipesData = response.data || response;
      setRecipes(Array.isArray(recipesData) ? recipesData : []);
    } catch (err) {
      console.error("Error loading recipes:", err);
      setError("Error al cargar las recetas");
      setRecipes([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (recipeId) => {
    Alert.alert(
      "Eliminar Receta",
      "¿Estás seguro de eliminar esta receta del producto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteRecipeFromProduct(product.id, recipeId);
              loadRecipes();
              onRefresh?.();
            } catch (err) {
              console.error("Error deleting recipe:", err);
              Alert.alert("Error", "No se pudo eliminar la receta");
            }
          },
        },
      ]
    );
  };

  const columns = [
    {
      key: "name",
      label: "RECETA",
      flex: 2,
      render: (item) => (
        <View style={styles.recipeContainer}>
          <View style={[styles.recipeIcon, { backgroundColor: "#F3F4F6" }]}>
            <Feather name="file-text" size={16} color="#6B7280" />
          </View>
          <View style={styles.recipeInfo}>
            <Text style={[styles.cellText, { color: theme.text }]}>
              {item.name || "-"}
            </Text>
            {item.unit && (
              <Text style={[styles.unitText, { color: theme.icon }]}>
                Unidad: {item.unit}
              </Text>
            )}
          </View>
        </View>
      ),
    },
    {
      key: "quantity",
      label: "CANTIDAD",
      flex: 1,
      render: (item) => (
        <View style={styles.quantityContainer}>
          <View style={[styles.quantityBadge, { backgroundColor: "#DBEAFE" }]}>
            <Text style={[styles.quantityText, { color: "#1E40AF" }]}>
              {item.quantity || item.pivot?.quantity || 0}
            </Text>
          </View>
        </View>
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
              backgroundColor: item.status === 5 ? "#D1FAE5" : "#FEE2E2",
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
            {item.status === 5 ? "Activo" : "Inactivo"}
          </Text>
        </View>
      ),
    },
    {
      key: "actions",
      label: "ACCIÓN",
      flex: 1,
      render: (item) => (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.recipe_id || item.id)}
          activeOpacity={0.7}
        >
          <Feather name="trash-2" size={16} color="#EF4444" />
        </TouchableOpacity>
      ),
    },
  ];

  if (isLoading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator color="#FF6B6B" size="large" />
        <Text style={[styles.loaderText, { color: theme.icon }]}>
          Cargando recetas...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Feather name="alert-circle" size={48} color="#EF4444" />
        <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={loadRecipes}
          activeOpacity={0.7}
        >
          <Feather name="refresh-cw" size={16} color="#FFF" />
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const existingRecipeIds = recipes.map((r) => r.recipe_id || r.id);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowAddModal(true)}
        activeOpacity={0.7}
      >
        <Feather name="plus-circle" size={18} color="#FFF" />
        <Text style={styles.addButtonText}>Agregar Recetas</Text>
      </TouchableOpacity>

      <DataTable
        columns={columns}
        data={recipes}
        emptyMessage="No hay recetas asignadas a este producto"
      />

      <AddRecipesModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        productId={product.id}
        existingRecipeIds={existingRecipeIds}
        theme={theme}
        onSuccess={() => {
          loadRecipes();
          onRefresh?.();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loader: {
    paddingVertical: 60,
    alignItems: "center",
    gap: 12,
  },
  loaderText: {
    fontSize: 14,
    fontWeight: "500",
  },
  errorContainer: {
    paddingVertical: 60,
    alignItems: "center",
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    fontWeight: "500",
    textAlign: "center",
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: "#FF6B6B",
  },
  retryButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: "#FF6B6B",
    marginBottom: 20,
  },
  addButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
  recipeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  recipeIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  recipeInfo: {
    flex: 1,
    gap: 2,
  },
  cellText: {
    fontSize: 14,
    fontWeight: "500",
  },
  unitText: {
    fontSize: 12,
    fontWeight: "400",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  quantityText: {
    fontSize: 13,
    fontWeight: "600",
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#FEE2E2",
  },
});