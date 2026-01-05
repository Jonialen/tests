// components/products/detail/AddMandatoryAddonModal.jsx (REFACTORIZADO)
import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { getAddonCategories } from "@/services/addon-service";
import { addMandatoryAddonToProduct } from "@/services/product-helper";
import { BaseSelectionModal } from "./BaseSelectionModal";
import { QuantityControls } from "./QuantityControls";

export function AddMandatoryAddonModal({
  visible,
  onClose,
  product,
  theme,
  onSuccess,
}) {
  const loadCategories = async () => {
    const response = await getAddonCategories();
    const allCategories = Array.isArray(response) ? response : response.data || [];

    // Filtrar categorías ya agregadas
    const existingIds =
      product.mandatory_complements?.map((addon) => addon.category_id) || [];

    return allCategories.filter((cat) => !existingIds.includes(cat.id));
  };

  const handleSave = async (selectedItems) => {
    // En modo single, solo hay un item
    const selected = selectedItems[0];
    if (!selected) return;

    await addMandatoryAddonToProduct(
      product,
      selected.id,
      selected.quantity
    );
  };

  const renderCategoryItem = ({
    item,
    isSelected,
    onSelect,
    quantity,
    onUpdateQuantity,
    theme,
  }) => (
    <View
      style={[
        styles.categoryCard,
        {
          backgroundColor: theme.background,
          borderColor: isSelected ? "#FF6B6B" : theme.border,
        },
      ]}
    >
      {/* Área clickable */}
      <TouchableOpacity
        style={styles.categoryTouchable}
        activeOpacity={0.7}
        onPress={onSelect}
      >
        <View style={styles.categoryItemContent}>
          <View
            style={[
              styles.categoryIcon,
              {
                backgroundColor: isSelected ? "#FFE4E6" : theme.card,
              },
            ]}
          >
            <Feather
              name="grid"
              size={18} // Más pequeño
              color={isSelected ? "#FF6B6B" : theme.icon}
            />
          </View>

          <Text
            style={[
              styles.categoryName,
              { color: isSelected ? "#FF6B6B" : theme.text },
            ]}
          >
            {item.name}
          </Text>
        </View>

        {isSelected && <Feather name="check-circle" size={18} color="#FF6B6B" />}
      </TouchableOpacity>

      {/* Selector de cantidad inline */}
      {isSelected && (
        <View style={styles.inlineQuantityRow}>
          <Text style={[styles.inlineLabel, { color: theme.text }]}>
            Cantidad requerida
          </Text>

          <QuantityControls
            value={quantity}
            onChange={onUpdateQuantity}
            theme={theme}
            size="small"
          />
        </View>
      )}
    </View>
  );

  return (
    <BaseSelectionModal
      visible={visible}
      onClose={onClose}
      title="Agregar Complemento Obligatorio"
      theme={theme}
      onSuccess={onSuccess}
      loadItems={loadCategories}
      onSave={handleSave}
      selectionMode="single"
      hasQuantity={true}
      renderItem={renderCategoryItem}
      hasSearch={false}
      emptyMessage="Todas las categorías ya están agregadas"
      saveButtonText="Agregar"
    />
  );
}

const styles = StyleSheet.create({
  categoryCard: {
    borderWidth: 2,
    borderRadius: 10, // Más compacto
    overflow: "hidden",
  },
  categoryTouchable: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10, // Más compacto
  },
  categoryItemContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10, // Más compacto
    flex: 1,
  },
  categoryIcon: {
    width: 36, // Más pequeño
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryName: {
    fontSize: 14, // Más pequeño
    fontWeight: "500",
    flex: 1,
  },
  inlineQuantityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10, // Más compacto
    paddingBottom: 10,
    paddingLeft: 56, // Ajustado
    gap: 10,
  },
  inlineLabel: {
    fontSize: 12, // Más pequeño
    fontWeight: "500",
    flex: 1,
  },
});