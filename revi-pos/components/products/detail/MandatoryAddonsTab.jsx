// components/products/detail/MandatoryAddonsTab.jsx
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";

import { DataTable } from "@/components/data-table";
import { AddMandatoryAddonModal } from "./AddMandatoryAddonModal";
import { removeMandatoryAddonFromProduct } from "@/services/product-helper";

export function MandatoryAddonsTab({ product, theme, onRefresh }) {
  const [showAddModal, setShowAddModal] = useState(false);

  // Los complementos obligatorios ya vienen en product.mandatory_complements
  const addons = Array.isArray(product?.mandatory_complements)
    ? product.mandatory_complements
    : [];

  const handleDelete = (categoryId) => {
    Alert.alert(
      "Eliminar Complemento",
      "¿Estás seguro de eliminar este complemento obligatorio?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await removeMandatoryAddonFromProduct(product, categoryId);
              onRefresh?.();
            } catch (err) {
              console.error("Error deleting addon:", err);
              Alert.alert(
                "Error",
                err.message || "No se pudo eliminar el complemento"
              );
            }
          },
        },
      ]
    );
  };

  const columns = [
    {
      key: "category_name",
      label: "CATEGORÍA DE COMPLEMENTO",
      flex: 2,
      render: (item) => (
        <Text style={[styles.cellText, { color: theme.text }]}>
          {item.name || item.category_name || "-"}
        </Text>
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
              {item.quantity || item.cantidad || 0}
            </Text>
          </View>
        </View>
      ),
    },
    {
      key: "complements",
      label: "COMPLEMENTOS",
      flex: 2,
      render: (item) => {
        const complements =
          item.complements_by_category || item.complements || [];
        return (
          <View style={styles.complementsList}>
            {complements.length > 0 ? (
              <View style={styles.complementTags}>
                {complements.slice(0, 3).map((comp) => (
                  <View
                    key={comp.id}
                    style={[
                      styles.complementTag,
                      { backgroundColor: "#F3F4F6" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.complementTagText,
                        { color: "#374151" },
                      ]}
                    >
                      {comp.name}
                    </Text>
                  </View>
                ))}
                {complements.length > 3 && (
                  <Text style={[styles.moreText, { color: theme.icon }]}>
                    +{complements.length - 3}
                  </Text>
                )}
              </View>
            ) : (
              <Text style={[styles.noComplements, { color: theme.icon }]}>
                Sin complementos
              </Text>
            )}
          </View>
        );
      },
    },
    {
      key: "actions",
      label: "ACCIÓN",
      flex: 1,
      render: (item) => (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.category_id || item.id)}
          activeOpacity={0.7}
        >
          <Feather name="trash-2" size={16} color="#EF4444" />
        </TouchableOpacity>
      ),
    },
  ];

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowAddModal(true)}
        activeOpacity={0.7}
      >
        <Feather name="plus-circle" size={18} color="#FFF" />
        <Text style={styles.addButtonText}>
          Agregar Complemento Obligatorio
        </Text>
      </TouchableOpacity>

      <DataTable
        columns={columns}
        data={addons}
        emptyMessage="No hay complementos obligatorios"
      />

      <AddMandatoryAddonModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        product={product}
        theme={theme}
        onSuccess={onRefresh}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    marginBottom: 16,
  },
  addButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
  cellText: {
    fontSize: 14,
    fontWeight: "500",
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
  complementsList: {
    flex: 1,
  },
  complementTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    alignItems: "center",
  },
  complementTag: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  complementTagText: {
    fontSize: 11,
    fontWeight: "600",
  },
  moreText: {
    fontSize: 11,
    fontWeight: "500",
  },
  noComplements: {
    fontSize: 12,
    fontWeight: "500",
    fontStyle: "italic",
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