// components/products/detail/InformationTab.jsx
import { PRODUCT_TYPE_OPTIONS, STATUS_LABELS } from "@/constants/product";
import { StyleSheet, Text, View } from "react-native";

export function InformationTab({ product, theme }) {
  const getProductTypeName = (value) => {
    const type = PRODUCT_TYPE_OPTIONS.find((t) => t.value === value);
    return type?.label || "-";
  };

  const getStatusLabel = (status) => {
    return STATUS_LABELS[status] || "Desconocido";
  };

  // Valores por defecto para evitar crashes
  const productName = product?.name || "-";
  const productPrice = product?.currency_price || product?.price || "-";
  const categoryName = product?.category_name || product?.category?.name || "-";
  const taxName = product?.tax_name || product?.tax?.name || "-";
  const itemType = product?.item_type || 0;
  const isFeatured = product?.is_featured ?? false;
  const status = product?.status ?? 10;
  const caution = product?.caution || product?.precaution || "-";
  const description = product?.description || "-";

  return (
    <View style={styles.container}>
      {/* Fila 1 */}
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.icon }]}>Nombre</Text>
          <Text style={[styles.value, { color: theme.text }]}>
            {productName}
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.icon }]}>Precio</Text>
          <Text style={[styles.value, { color: theme.text }]}>
            {productPrice}
          </Text>
        </View>
      </View>

      {/* Fila 2 */}
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.icon }]}>Categoría</Text>
          <Text style={[styles.value, { color: theme.text }]}>
            {categoryName}
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.icon }]}>Impuesto</Text>
          <Text style={[styles.value, { color: theme.text }]}>{taxName}</Text>
        </View>
      </View>

      {/* Fila 3 */}
      {/* <View style={styles.row}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.icon }]}>Tipo</Text>
          <Text style={[styles.value, { color: theme.text }]}>
            {getProductTypeName(itemType)}
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.icon }]}>Destacado</Text>
          <Text style={[styles.value, { color: theme.text }]}>
            {isFeatured ? "Sí" : "No"}
          </Text>
        </View>
      </View> */}

      {/* Fila 4 */}
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.icon }]}>Estado</Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: status === 5 ? "#D1FAE5" : "#FEE2E2",
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color: status === 5 ? "#059669" : "#DC2626",
                },
              ]}
            >
              {getStatusLabel(status)}
            </Text>
          </View>
        </View>

        <View style={styles.field} />
      </View>

      {/* Precaución */}
      {/* <View style={styles.fullField}>
        <Text style={[styles.label, { color: theme.icon }]}>Precaución</Text>
        <View
          style={[
            styles.textArea,
            {
              backgroundColor: theme.background,
              borderColor: theme.border,
            },
          ]}
        >
          <Text style={[styles.textAreaContent, { color: theme.text }]}>
            {caution}
          </Text>
        </View>
      </View> */}

      {/* Descripción */}
      <View style={styles.fullField}>
        <Text style={[styles.label, { color: theme.icon }]}>Descripción</Text>
        <View
          style={[
            styles.textArea,
            {
              backgroundColor: theme.background,
              borderColor: theme.border,
            },
          ]}
        >
          <Text style={[styles.textAreaContent, { color: theme.text }]}>
            {description}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  row: {
    flexDirection: "row",
    gap: 20,
  },
  field: {
    flex: 1,
  },
  fullField: {
    width: "100%",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 15,
    fontWeight: "500",
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 13,
    fontWeight: "600",
  },
  textArea: {
    minHeight: 80,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  textAreaContent: {
    fontSize: 14,
    lineHeight: 20,
  },
});