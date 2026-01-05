// components/products/detail/AddComplementsModal.jsx (REFACTORIZADO)
import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { getComplements } from "@/services/addon-service";
import { addMultipleComplementsToProduct } from "@/services/product-helper";
import { BaseSelectionModal } from "./BaseSelectionModal";

export function AddComplementsModal({
  visible,
  onClose,
  product,
  theme,
  onSuccess,
}) {
  const loadComplements = async () => {
    const response = await getComplements({ status: 5 });
    const allComplements = Array.isArray(response) ? response : response.data || [];

    // Filtrar complementos ya agregados
    const existingIds =
      product.complements?.map((comp) =>
        typeof comp === "object" ? comp.id : comp
      ) || [];

    return allComplements.filter((comp) => !existingIds.includes(comp.id));
  };

  const handleSave = async (selectedItems) => {
    const complementIds = selectedItems.map((item) => item.id);
    await addMultipleComplementsToProduct(product, complementIds);
  };

  const renderComplementItem = ({ item, isSelected, onSelect, theme }) => (
    <TouchableOpacity
      style={[
        styles.complementItem,
        {
          backgroundColor: theme.background,
          borderColor: isSelected ? "#FF6B6B" : theme.border,
        },
        isSelected && styles.complementItemSelected,
      ]}
      onPress={onSelect}
      activeOpacity={0.7}
    >
      <View style={styles.complementItemContent}>
        <View
          style={[
            styles.complementIcon,
            {
              backgroundColor: isSelected ? "#FFE4E6" : theme.card,
            },
          ]}
        >
          <Feather
            name="package"
            size={20}
            color={isSelected ? "#FF6B6B" : theme.icon}
          />
        </View>

        <View style={styles.complementInfo}>
          <Text style={[styles.complementName, { color: theme.text }]}>
            {item.name}
          </Text>

          <View style={styles.complementDetails}>
            {item.price != null && (
              <Text style={[styles.complementPrice, { color: theme.icon }]}>
                {item.currency_price || `$${item.price}`}
              </Text>
            )}
            {item.categories && item.categories.length > 0 && (
              <>
                <Text style={[styles.separator, { color: theme.icon }]}>•</Text>
                <Text style={[styles.categoriesCount, { color: theme.icon }]}>
                  {item.categories.length} categoría
                  {item.categories.length > 1 ? "s" : ""}
                </Text>
              </>
            )}
          </View>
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
  );

  return (
    <BaseSelectionModal
      visible={visible}
      onClose={onClose}
      title="Agregar Complementos"
      theme={theme}
      onSuccess={onSuccess}
      loadItems={loadComplements}
      onSave={handleSave}
      selectionMode="multiple"
      hasQuantity={false}
      renderItem={renderComplementItem}
      hasSearch={true}
      filterItem={(item, searchText) =>
        item.name.toLowerCase().includes(searchText.toLowerCase())
      }
      emptyMessage="Todos los complementos ya están agregados"
      saveButtonText="Agregar"
    />
  );
}

const styles = StyleSheet.create({
  complementItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10, // Más compacto
    borderRadius: 10,
    borderWidth: 2,
  },
  complementItemSelected: {
    borderWidth: 2,
  },
  complementItemContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10, // Más compacto
    flex: 1,
  },
  complementIcon: {
    width: 38, // Más pequeño
    height: 38,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  complementInfo: {
    flex: 1,
    gap: 3,
  },
  complementName: {
    fontSize: 14, // Más pequeño
    fontWeight: "500",
  },
  complementDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  complementPrice: {
    fontSize: 12, // Más pequeño
    fontWeight: "500",
  },
  separator: {
    fontSize: 9,
  },
  categoriesCount: {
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
});