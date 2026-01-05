// components/products/detail/ImagesTab.jsx
import { Image, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

export function ImagesTab({ product, theme }) {
  const hasImage = product.image && product.image !== "";

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>
        Imagen del Producto
      </Text>

      {hasImage ? (
        <Image source={{ uri: product.image }} style={styles.image} />
      ) : (
        <View
          style={[
            styles.noImage,
            {
              backgroundColor: theme.background,
              borderColor: theme.border,
            },
          ]}
        >
          <Feather name="image" size={48} color={theme.icon} />
          <Text style={[styles.noImageText, { color: theme.icon }]}>
            Sin imagen
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  image: {
    width: "100%",
    height: 300,
    borderRadius: 12,
    resizeMode: "cover",
  },
  noImage: {
    width: "100%",
    height: 300,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  noImageText: {
    fontSize: 14,
    fontWeight: "500",
  },
});