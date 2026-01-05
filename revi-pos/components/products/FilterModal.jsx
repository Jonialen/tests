import { Feather } from "@expo/vector-icons";
import {
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FilterDropdown } from "./FilterDropdown";
import { FilterField } from "./FilterField";
import { styles } from "@/components/styles/products/filter-modal.styles";

import {
  PRODUCT_TYPE_OPTIONS,
  FEATURED_OPTIONS,
  STATUS_OPTIONS,
} from "@/constants/product";

export function FilterModal({
  visible,
  tempFilters,
  setTempFilters,
  onApply,
  onClear,
  onClose,
  categoryOptions,
  taxOptions,
  theme,
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.content, { backgroundColor: theme.card }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <Text style={[styles.title, { color: theme.text }]}>
              Filtrar Productos
            </Text>

            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={24} color={theme.icon} />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator
          >
            {/* Nombre y Precio */}
            <View style={styles.row}>
              <FilterField
                label="BUSCAR POR NOMBRE"
                value={tempFilters.name}
                onChangeText={(text) =>
                  setTempFilters((prev) => ({ ...prev, name: text }))
                }
                placeholder="Nombre del producto..."
                theme={theme}
              />

              <FilterField
                label="PRECIO MÁXIMO"
                value={tempFilters.price}
                onChangeText={(text) =>
                  setTempFilters((prev) => ({ ...prev, price: text }))
                }
                placeholder="0.00"
                keyboardType="decimal-pad"
                theme={theme}
              />
            </View>

            {/* Categoría y Tipo */}
            <View style={styles.row}>
              <FilterDropdown
                label="CATEGORÍA"
                value={tempFilters.category_id}
                onChange={(value) =>
                  setTempFilters((prev) => ({
                    ...prev,
                    category_id: value,
                  }))
                }
                options={categoryOptions}
                placeholder="Seleccionar categoría"
                theme={theme}
              />

              <FilterDropdown
                label="TIPO DE PRODUCTO"
                value={tempFilters.product_type}
                onChange={(value) =>
                  setTempFilters((prev) => ({
                    ...prev,
                    product_type: value,
                  }))
                }
                options={PRODUCT_TYPE_OPTIONS}
                placeholder="Seleccionar tipo"
                theme={theme}
              />
            </View>

            {/* Impuesto y Destacado */}
            <View style={styles.row}>
              <FilterDropdown
                label="IMPUESTO"
                value={tempFilters.tax}
                onChange={(value) =>
                  setTempFilters((prev) => ({ ...prev, tax: value }))
                }
                options={taxOptions}
                placeholder="Seleccionar impuesto"
                theme={theme}
              />

              <FilterDropdown
                label="ES DESTACADO"
                value={tempFilters.is_featured}
                onChange={(value) =>
                  setTempFilters((prev) => ({
                    ...prev,
                    is_featured: value,
                  }))
                }
                options={FEATURED_OPTIONS}
                placeholder="Seleccionar opción"
                theme={theme}
              />
            </View>

            {/* Estado */}
            <View style={styles.row}>
              <FilterDropdown
                label="ESTADO"
                value={tempFilters.status}
                onChange={(value) =>
                  setTempFilters((prev) => ({ ...prev, status: value }))
                }
                options={STATUS_OPTIONS}
                placeholder="Seleccionar estado"
                theme={theme}
              />

              {/* Spacer */}
              <View style={styles.field} />
            </View>
          </ScrollView>

          {/* Footer con Safe Area */}
          <View 
            style={[
              styles.footer, 
              { 
                borderTopColor: theme.border,
                paddingBottom: Math.max(insets.bottom, 20)
              }
            ]}
          >
            <TouchableOpacity
              style={[styles.clearButton, { borderColor: theme.border }]}
              onPress={onClear}
              activeOpacity={0.7}
            >
              <Feather name="x" size={18} color={theme.text} />
              <Text style={[styles.clearButtonText, { color: theme.text }]}>
                Limpiar Filtros
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.applyButton, { backgroundColor: "#FF6B6B" }]}
              onPress={onApply}
              activeOpacity={0.7}
            >
              <Feather name="search" size={18} color="#FFF" />
              <Text style={styles.applyButtonText}>
                Aplicar Filtros
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}