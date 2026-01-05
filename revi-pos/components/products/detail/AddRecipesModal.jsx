// components/products/detail/AddRecipesModal.jsx (REFACTORIZADO)
import { Feather } from "@expo/vector-icons";
import React, { useCallback } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { getRecipes } from "@/services/addon-service";
import { addRecipesToProduct } from "@/services/product-service";
import { BaseSelectionModal } from "./BaseSelectionModal";
import { QuantityControls } from "./QuantityControls";

export function AddRecipesModal({
  visible,
  onClose,
  productId,
  existingRecipeIds,
  theme,
  onSuccess,
}) {
  const loadRecipes = useCallback(async () => {
    const response = await getRecipes({
      paginate: 0,
      status: 5,
    });

    let allRecipes = [];
    if (Array.isArray(response)) {
      allRecipes = response;
    } else if (response?.data) {
      allRecipes = Array.isArray(response.data) ? response.data : [];
    }

    // Filtrar recetas ya agregadas
    return allRecipes.filter((recipe) => !existingRecipeIds.includes(recipe.id));
  }, [existingRecipeIds]);

  const handleSave = useCallback(async (selectedItems) => {
    // Convertir a formato esperado: { recipe_id, quantity }
    const recipes = selectedItems.map((item) => ({
      recipe_id: item.id,
      quantity: item.quantity,
    }));

    await addRecipesToProduct(productId, recipes);
  }, [productId]);

  const filterItem = useCallback((item, searchText) => {
    return item.name.toLowerCase().includes(searchText.toLowerCase());
  }, []);

  const renderRecipeItem = useCallback(({
    item,
    isSelected,
    onSelect,
    quantity,
    onUpdateQuantity,
    theme,
  }) => (
    <RecipeItem
      item={item}
      isSelected={isSelected}
      onSelect={onSelect}
      quantity={quantity}
      onUpdateQuantity={onUpdateQuantity}
      theme={theme}
    />
  ), []);

  return (
    <BaseSelectionModal
      visible={visible}
      onClose={onClose}
      title="Agregar Recetas"
      theme={theme}
      onSuccess={onSuccess}
      loadItems={loadRecipes}
      onSave={handleSave}
      selectionMode="multiple"
      hasQuantity={true}
      renderItem={renderRecipeItem}
      hasSearch={true}
      filterItem={filterItem}
      emptyMessage="Todas las recetas ya están agregadas"
      saveButtonText="Agregar"
    />
  );
}

// Componente separado y memoizado para cada receta
const RecipeItem = React.memo(({
  item,
  isSelected,
  onSelect,
  quantity,
  onUpdateQuantity,
  theme,
}) => (
  <View
    style={[
      styles.recipeItem,
      {
        backgroundColor: theme.background,
        borderColor: isSelected ? "#FF6B6B" : theme.border,
      },
      isSelected && styles.recipeItemSelected,
    ]}
  >
    <TouchableOpacity
      style={styles.recipeItemHeader}
      onPress={onSelect}
      activeOpacity={0.7}
    >
      <View style={styles.recipeItemContent}>
        <View
          style={[
            styles.recipeIcon,
            {
              backgroundColor: isSelected ? "#FFE4E6" : theme.card,
            },
          ]}
        >
          <Feather
            name="file-text"
            size={20}
            color={isSelected ? "#FF6B6B" : theme.icon}
          />
        </View>

        <View style={styles.recipeInfo}>
          <Text style={[styles.recipeName, { color: theme.text }]}>
            {item.name}
          </Text>
          {item.unit && (
            <Text style={[styles.recipeUnit, { color: theme.icon }]}>
              Unidad: {item.unit}
            </Text>
          )}
        </View>
      </View>

      <View
        style={[
          styles.checkbox,
          {
            borderColor: isSelected ? "#FF6B6B" : theme.border,
            backgroundColor: isSelected ? "#FF6B6B" : "transparent",
          },
        ]}
      >
        {isSelected && <Feather name="check" size={16} color="#FFF" />}
      </View>
    </TouchableOpacity>

    {/* Controles de cantidad */}
    {isSelected && (
      <View
        style={[
          styles.quantitySection,
          { borderTopColor: theme.border },
        ]}
      >
        <Text style={[styles.quantityLabel, { color: theme.icon }]}>
          Cantidad:
        </Text>
        
        <QuantityControls
          value={quantity}
          onChange={onUpdateQuantity}
          theme={theme}
          size="small"
          editable={true}
        />
      </View>
    )}
  </View>
), (prevProps, nextProps) => {
  // Solo re-renderizar si estas props cambian
  return (
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.quantity === nextProps.quantity &&
    prevProps.item.id === nextProps.item.id
  );
});

const styles = StyleSheet.create({
  recipeItem: {
    borderRadius: 10, // Más compacto
    borderWidth: 2,
    overflow: "hidden",
  },
  recipeItemSelected: {
    borderWidth: 2,
  },
  recipeItemHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10, // Más compacto
  },
  recipeItemContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10, // Más compacto
    flex: 1,
  },
  recipeIcon: {
    width: 38, // Más pequeño
    height: 38,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  recipeInfo: {
    flex: 1,
    gap: 3,
  },
  recipeName: {
    fontSize: 14, // Más pequeño
    fontWeight: "500",
  },
  recipeUnit: {
    fontSize: 11, // Más pequeño
    fontWeight: "400",
  },
  checkbox: {
    width: 22, // Más pequeño
    height: 22,
    borderRadius: 5,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  quantitySection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10, // Más compacto
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  quantityLabel: {
    fontSize: 12, // Más pequeño
    fontWeight: "600",
  },
});