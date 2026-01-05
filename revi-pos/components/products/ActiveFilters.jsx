import { Feather } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "@/components/styles/products/active-filters.styles";

export function ActiveFilters({
  filters,
  theme,
  onRemoveFilter,
  onClearAll,
  getCategoryName,
  getProductTypeName,
  getFeaturedName,
  getTaxName,
  statusLabels,
}) {
  const hasActiveFilters =
    filters.name ||
    filters.price ||
    filters.category_id ||
    filters.product_type ||
    filters.is_featured !== null ||
    filters.tax ||
    filters.status;

  if (!hasActiveFilters) return null;

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.icon }]}>
        Filtros activos:
      </Text>

      <View style={styles.chipsContainer}>
        {/* Nombre */}
        {filters.name && (
          <View style={[styles.chip, { backgroundColor: `${theme.tint}15` }]}>
            <Text style={[styles.chipText, { color: theme.tint }]}>
              Nombre: {filters.name}
            </Text>
            <TouchableOpacity onPress={() => onRemoveFilter("name")}>
              <Feather name="x" size={14} color={theme.tint} />
            </TouchableOpacity>
          </View>
        )}

        {/* Precio */}
        {filters.price && (
          <View style={[styles.chip, { backgroundColor: `${theme.tint}15` }]}>
            <Text style={[styles.chipText, { color: theme.tint }]}>
              Precio: ${filters.price}
            </Text>
            <TouchableOpacity onPress={() => onRemoveFilter("price")}>
              <Feather name="x" size={14} color={theme.tint} />
            </TouchableOpacity>
          </View>
        )}

        {/* Categoría */}
        {filters.category_id && (
          <View style={[styles.chip, { backgroundColor: `${theme.tint}15` }]}>
            <Text style={[styles.chipText, { color: theme.tint }]}>
              Categoría: {getCategoryName(filters.category_id)}
            </Text>
            <TouchableOpacity onPress={() => onRemoveFilter("category_id")}>
              <Feather name="x" size={14} color={theme.tint} />
            </TouchableOpacity>
          </View>
        )}

        {/* Tipo */}
        {filters.product_type && (
          <View style={[styles.chip, { backgroundColor: `${theme.tint}15` }]}>
            <Text style={[styles.chipText, { color: theme.tint }]}>
              Tipo: {getProductTypeName(filters.product_type)}
            </Text>
            <TouchableOpacity onPress={() => onRemoveFilter("product_type")}>
              <Feather name="x" size={14} color={theme.tint} />
            </TouchableOpacity>
          </View>
        )}

        {/* Destacado */}
        {filters.is_featured !== null && (
          <View style={[styles.chip, { backgroundColor: `${theme.tint}15` }]}>
            <Text style={[styles.chipText, { color: theme.tint }]}>
              Destacado: {getFeaturedName(filters.is_featured)}
            </Text>
            <TouchableOpacity onPress={() => onRemoveFilter("is_featured")}>
              <Feather name="x" size={14} color={theme.tint} />
            </TouchableOpacity>
          </View>
        )}

        {/* Impuesto */}
        {filters.tax && (
          <View style={[styles.chip, { backgroundColor: `${theme.tint}15` }]}>
            <Text style={[styles.chipText, { color: theme.tint }]}>
              Impuesto: {getTaxName(filters.tax)}
            </Text>
            <TouchableOpacity onPress={() => onRemoveFilter("tax")}>
              <Feather name="x" size={14} color={theme.tint} />
            </TouchableOpacity>
          </View>
        )}

        {/* Estado */}
        {filters.status && (
          <View style={[styles.chip, { backgroundColor: `${theme.tint}15` }]}>
            <Text style={[styles.chipText, { color: theme.tint }]}>
              Estado: {statusLabels[filters.status]}
            </Text>
            <TouchableOpacity onPress={() => onRemoveFilter("status")}>
              <Feather name="x" size={14} color={theme.tint} />
            </TouchableOpacity>
          </View>
        )}

        {/* Limpiar todo */}
        <TouchableOpacity style={styles.clearAll} onPress={onClearAll}>
          <Text style={[styles.clearAllText, { color: theme.icon }]}>
            Limpiar todo
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
