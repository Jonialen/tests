// components/products/detail/AddonsTab.jsx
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
import { AddComplementsModal } from "./AddComplementsModal";
import { removeComplementFromProduct } from "@/services/product-helper";

export function AddonsTab({ product, theme, onRefresh }) {
  const [showAddModal, setShowAddModal] = useState(false);

  // Los complementos ya vienen en product.complements como objetos completos
  const addons = Array.isArray(product?.complements) ? product.complements : [];

  const handleDelete = (complementId) => {
    Alert.alert(
      "Eliminar Complemento",
      "¿Estás seguro de eliminar este complemento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await removeComplementFromProduct(product, complementId);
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
      key: "name",
      label: "COMPLEMENTO",
      flex: 2,
      render: (item) => (
        <View style={styles.complementContainer}>
          <View
            style={[styles.complementIcon, { backgroundColor: "#F3F4F6" }]}
          >
            <Feather name="package" size={16} color="#6B7280" />
          </View>
          <View style={styles.complementInfo}>
            <Text style={[styles.cellText, { color: theme.text }]}>
              {item.name || "-"}
            </Text>
            {item.price > 0 && (
              <Text style={[styles.priceText, { color: theme.icon }]}>
                Q{item.price}
              </Text>
            )}
          </View>
        </View>
      ),
    },
    {
      key: "description",
      label: "DESCRIPCIÓN",
      flex: 2,
      render: (item) => (
        <Text
          style={[styles.cellText, { color: theme.icon }]}
          numberOfLines={2}
        >
          {item.description || "-"}
        </Text>
      ),
    },
    {
      key: "actions",
      label: "ACCIÓN",
      flex: 1,
      render: (item) => (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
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
        <Text style={styles.addButtonText}>Agregar Complemento</Text>
      </TouchableOpacity>

      <DataTable
        columns={columns}
        data={addons}
        emptyMessage="No hay complementos opcionales"
      />

      <AddComplementsModal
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
  complementContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  complementIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  complementInfo: {
    flex: 1,
    gap: 2,
  },
  cellText: {
    fontSize: 14,
    fontWeight: "500",
  },
  priceText: {
    fontSize: 12,
    fontWeight: "500",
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