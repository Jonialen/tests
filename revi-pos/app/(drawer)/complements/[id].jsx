import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { getComplementById } from "@/services/complement-service";

// Status Enum
const STATUS = {
  ACTIVE: 5,
  INACTIVE: 10,
};

const STATUS_LABELS = {
  5: "Activo",
  10: "Inactivo",
};

/**
 * Complement Detail Screen
 * Muestra información detallada de un complemento
 */
export default function ComplementDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  const [complement, setComplement] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const errorColor = theme?.error ?? Colors.palette.error;
  const successColor = theme?.success ?? Colors.palette.success;

  const loadComplement = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await getComplementById(id);
      setComplement(response.data);
    } catch (err) {
      console.error("Error loading complement:", err);
      setError("No se pudo cargar la información del complemento");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadComplement();
    }, [loadComplement])
  );

  const handleBack = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.tint} />
          <Text style={[styles.loadingText, { color: theme.text }]}>
            Cargando...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !complement) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={48} color={errorColor} />
          <Text style={[styles.errorTitle, { color: theme.text }]}>Error</Text>
          <Text style={[styles.errorMessage, { color: theme.icon }]}>
            {error || "Complemento no encontrado"}
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: theme.tint }]}
            onPress={handleBack}
            activeOpacity={0.8}
          >
            <Feather name="arrow-left" size={20} color="#FFFFFF" />
            <Text style={styles.backButtonText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={[styles.backIconButton, { backgroundColor: theme.card }]}
            activeOpacity={0.8}
          >
            <Feather name="arrow-left" size={20} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Detalle del Complemento
          </Text>
        </View>

        {/* Content Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          {/* Icon */}
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: `${theme.tint}20` },
            ]}
          >
            <Feather name="package" size={40} color={theme.tint} />
          </View>

          {/* Name */}
          <Text style={[styles.complementName, { color: theme.text }]}>
            {complement.name}
          </Text>

          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={[styles.priceLabel, { color: theme.icon }]}>
              Precio
            </Text>
            <Text style={[styles.priceValue, { color: theme.tint }]}>
              Q{parseFloat(complement.price || 0).toFixed(2)}
            </Text>
          </View>

          {/* Info Section */}
          <View style={styles.infoSection}>
            {/* Categories */}
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.icon }]}>
                Categorías
              </Text>
              <View style={styles.categoriesWrapper}>
                {complement.categories && complement.categories.length > 0 ? (
                  complement.categories.map((cat) => (
                    <View
                      key={cat.id}
                      style={[
                        styles.categoryBadge,
                        { backgroundColor: `${theme.tint}20` },
                      ]}
                    >
                      <Text
                        style={[styles.categoryText, { color: theme.tint }]}
                      >
                        {cat.name}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={[styles.infoValue, { color: theme.text }]}>
                    Sin categoría
                  </Text>
                )}
              </View>
            </View>

            {/* Status */}
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.icon }]}>
                Estado
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      complement.status === STATUS.ACTIVE
                        ? `${successColor}20`
                        : `${errorColor}20`,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    {
                      color:
                        complement.status === STATUS.ACTIVE
                          ? successColor
                          : errorColor,
                    },
                  ]}
                >
                  {STATUS_LABELS[complement.status] || "Desconocido"}
                </Text>
              </View>
            </View>

            {/* Description */}
            {complement.description && (
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.icon }]}>
                  Descripción
                </Text>
                <Text style={[styles.descriptionText, { color: theme.text }]}>
                  {complement.description}
                </Text>
              </View>
            )}

            {/* Created At */}
            {complement.created_at && (
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.icon }]}>
                  Fecha de Creación
                </Text>
                <Text style={[styles.infoValue, { color: theme.text }]}>
                  {new Date(complement.created_at).toLocaleDateString("es-GT", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </Text>
              </View>
            )}

            {/* Updated At */}
            {complement.updated_at && (
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.icon }]}>
                  Última Actualización
                </Text>
                <Text style={[styles.infoValue, { color: theme.text }]}>
                  {new Date(complement.updated_at).toLocaleDateString("es-GT", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "500",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 16,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: "700",
  },
  errorMessage: {
    fontSize: 16,
    textAlign: "center",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 16,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 24,
  },
  backIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    flex: 1,
  },
  card: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    alignItems: "center",
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  complementName: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
  },
  priceContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  priceLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 32,
    fontWeight: "700",
  },
  infoSection: {
    width: "100%",
    gap: 16,
  },
  infoRow: {
    width: "100%",
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 22,
  },
  categoriesWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
