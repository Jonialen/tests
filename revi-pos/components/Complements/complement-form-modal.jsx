import { Feather } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  createComplement,
  updateComplement,
} from "@/services/complement-service";

// Status Enum
const STATUS = {
  ACTIVE: 5,
  INACTIVE: 10,
};

/**
 * Complement Form Modal
 * Modal for creating and editing complements
 */
export function ComplementFormModal({
  visible,
  complement = null,
  categories = [],
  theme,
  onClose,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    status: STATUS.ACTIVE,
    categories: [],
    description: "",
  });

  // Multi-select categories state
  const [selectedCategories, setSelectedCategories] = useState([]);

  // Load complement data when editing
  useEffect(() => {
    if (complement) {
      setFormData({
        name: complement.name || "",
        price: complement.price?.toString() || "",
        status: complement.status || STATUS.ACTIVE,
        categories: complement.categories?.map((cat) => cat.id) || [],
        description: complement.description || "",
      });
      setSelectedCategories(complement.categories?.map((cat) => cat.id) || []);
    } else {
      resetForm();
    }
  }, [complement, visible]);

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      status: STATUS.ACTIVE,
      categories: [],
      description: "",
    });
    setSelectedCategories([]);
    setErrors({});
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "El nombre es requerido";
    }

    if (!formData.price || parseFloat(formData.price) < 0) {
      newErrors.price = "El precio debe ser mayor o igual a 0";
    }

    if (selectedCategories.length === 0) {
      newErrors.categories = "Debe seleccionar al menos una categoría";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      return;
    }

    try {
      setIsLoading(true);
      setErrors({});

      const data = {
        name: formData.name.trim(),
        price: parseFloat(formData.price),
        status: formData.status,
        categories: selectedCategories,
        description: formData.description.trim(),
      };

      if (complement) {
        // Update existing complement
        await updateComplement(complement.id, data);
        Alert.alert("Éxito", "Complemento actualizado correctamente");
      } else {
        // Create new complement
        await createComplement(data);
        Alert.alert("Éxito", "Complemento creado correctamente");
      }

      onClose(true); // true = should refresh list
    } catch (error) {
      console.error("Error saving complement:", error);

      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        Alert.alert(
          "Error",
          complement
            ? "No se pudo actualizar el complemento"
            : "No se pudo crear el complemento"
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose(false);
  };

  const toggleCategory = (categoryId) => {
    setSelectedCategories((prev) => {
      if (prev.includes(categoryId)) {
        return prev.filter((id) => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  const getCategoryName = (id) => {
    const category = categories.find((cat) => cat.id === id);
    return category?.name || "";
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {complement ? "Editar Complemento" : "Crear Complemento"}
          </Text>
          <TouchableOpacity onPress={handleClose} activeOpacity={0.8}>
            <Feather name="x" size={24} color={theme.icon} />
          </TouchableOpacity>
        </View>

        {/* Form */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Name */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              Nombre <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.card,
                  borderColor: errors.name ? theme.error : theme.border,
                  color: theme.text,
                },
              ]}
              placeholder="Nombre del complemento"
              placeholderTextColor={theme.icon}
              value={formData.name}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, name: text }))
              }
            />
            {errors.name && (
              <Text style={[styles.errorText, { color: theme.error }]}>
                {errors.name}
              </Text>
            )}
          </View>

          {/* Price */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              Precio <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.card,
                  borderColor: errors.price ? theme.error : theme.border,
                  color: theme.text,
                },
              ]}
              placeholder="0.00"
              placeholderTextColor={theme.icon}
              value={formData.price}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, price: text }))
              }
              keyboardType="decimal-pad"
            />
            {errors.price && (
              <Text style={[styles.errorText, { color: theme.error }]}>
                {errors.price}
              </Text>
            )}
          </View>

          {/* Categories */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              Categorías <Text style={styles.required}>*</Text>
            </Text>
            <View
              style={[
                styles.categoriesContainer,
                { borderColor: errors.categories ? theme.error : theme.border },
              ]}
            >
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: selectedCategories.includes(category.id)
                        ? theme.tint
                        : theme.card,
                      borderColor: selectedCategories.includes(category.id)
                        ? theme.tint
                        : theme.border,
                    },
                  ]}
                  onPress={() => toggleCategory(category.id)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      {
                        color: selectedCategories.includes(category.id)
                          ? "#FFFFFF"
                          : theme.text,
                      },
                    ]}
                  >
                    {category.name}
                  </Text>
                  {selectedCategories.includes(category.id) && (
                    <Feather name="check" size={16} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
            {selectedCategories.length > 0 && (
              <Text style={[styles.helperText, { color: theme.icon }]}>
                {selectedCategories.length} categoría(s) seleccionada(s)
              </Text>
            )}
            {errors.categories && (
              <Text style={[styles.errorText, { color: theme.error }]}>
                {errors.categories}
              </Text>
            )}
          </View>

          {/* Status */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>Estado</Text>
            <View style={styles.radioGroup}>
              <TouchableOpacity
                style={styles.radioOption}
                onPress={() =>
                  setFormData((prev) => ({ ...prev, status: STATUS.ACTIVE }))
                }
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.radioCircle,
                    { borderColor: theme.border },
                    formData.status === STATUS.ACTIVE && {
                      borderColor: theme.tint,
                    },
                  ]}
                >
                  {formData.status === STATUS.ACTIVE && (
                    <View
                      style={[
                        styles.radioInner,
                        { backgroundColor: theme.tint },
                      ]}
                    />
                  )}
                </View>
                <Text style={[styles.radioLabel, { color: theme.text }]}>
                  Activo
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.radioOption}
                onPress={() =>
                  setFormData((prev) => ({ ...prev, status: STATUS.INACTIVE }))
                }
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.radioCircle,
                    { borderColor: theme.border },
                    formData.status === STATUS.INACTIVE && {
                      borderColor: theme.tint,
                    },
                  ]}
                >
                  {formData.status === STATUS.INACTIVE && (
                    <View
                      style={[
                        styles.radioInner,
                        { backgroundColor: theme.tint },
                      ]}
                    />
                  )}
                </View>
                <Text style={[styles.radioLabel, { color: theme.text }]}>
                  Inactivo
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Description */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              Descripción
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                  color: theme.text,
                },
              ]}
              placeholder="Descripción del complemento (opcional)"
              placeholderTextColor={theme.icon}
              value={formData.description}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, description: text }))
              }
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: theme.border }]}>
          <TouchableOpacity
            style={[styles.cancelButton, { borderColor: theme.border }]}
            onPress={handleClose}
            activeOpacity={0.8}
            disabled={isLoading}
          >
            <Text style={[styles.cancelButtonText, { color: theme.text }]}>
              Cancelar
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.submitButton, { backgroundColor: theme.tint }]}
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Feather name="check" size={20} color="#FFFFFF" />
                <Text style={styles.submitButtonText}>
                  {complement ? "Actualizar" : "Crear"}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
  },
  required: {
    color: "#EF4444",
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  textArea: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  categoriesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: "500",
  },
  helperText: {
    fontSize: 13,
    marginTop: 6,
  },
  errorText: {
    fontSize: 13,
    marginTop: 6,
  },
  radioGroup: {
    flexDirection: "row",
    gap: 24,
  },
  radioOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  radioLabel: {
    fontSize: 15,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  submitButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
