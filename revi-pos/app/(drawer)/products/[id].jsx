// app/(drawer)/products/[id].jsx
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


import { ProductTabs } from "@/components/products/detail/ProductTabs";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { getProductDetail } from "@/services/product-service";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProduct = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await getProductDetail(id);
      
      // Manejar diferentes estructuras de respuesta
      const productData = response.data || response;
      
      if (!productData) {
        throw new Error("No se recibieron datos del producto");
      }
      
      setProduct(productData);
    } catch (err) {
      console.error("Error loading product:", err);
      setError(err.message || "Error al cargar el producto");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <View style={styles.loader}>
          <ActivityIndicator color="#FF6B6B" size="large" />
          <Text style={[styles.loaderText, { color: theme.text }]}>
            Cargando producto...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={48} color={theme.icon} />
          <Text style={[styles.errorText, { color: theme.text }]}>
            {error || "No se encontró el producto"}
          </Text>
          <TouchableOpacity
            onPress={loadProduct}
            style={[styles.errorButton, { marginBottom: 8 }]}
          >
            <Feather name="refresh-cw" size={18} color="#FFF" />
            <Text style={styles.errorButtonText}>Reintentar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[
              styles.errorButton,
              { backgroundColor: theme.background, borderWidth: 1 },
            ]}
          >
            <Feather name="arrow-left" size={18} color={theme.text} />
            <Text style={[styles.errorButtonText, { color: theme.text }]}>
              Volver
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      {/* Back button */}
      <View style={styles.backContainer}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={20} color={theme.text} />
          <Text style={[styles.backText, { color: theme.text }]}>
            Volver
          </Text>
        </TouchableOpacity>
      </View>


      {/* Tabs */}
      <ProductTabs product={product} theme={theme} onRefresh={loadProduct} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backContainer: {
  paddingHorizontal: 16,
  paddingVertical: 12,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
  },

  backText: {
    fontSize: 16,
    fontWeight: "500",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loaderText: {
    fontSize: 16,
    fontWeight: "500",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  errorButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#FF6B6B",
  },
  errorButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
});