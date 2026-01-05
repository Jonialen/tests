import { Feather } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { createProduct, updateProduct } from "@/services/product-service";
import { useCategories } from "@/hooks/use-categories";
import { useTaxes } from "@/hooks/use-taxes";

import {
  PRODUCT_STATUS,
  PRODUCT_TYPE,
  FEATURED,
  PRODUCT_TYPE_OPTIONS,
  FEATURED_OPTIONS,
  STATUS_OPTIONS,
} from "@/constants/product";

import { FilterField } from "./FilterField";
import { FilterDropdown } from "./FilterDropdown";
import { RadioGroup } from "./RadioGroup";
import { ImagePicker } from "./ImagePicker";
import { TextArea } from "./TextArea";

import { styles } from "@/components/styles/products/product-form.styles";

export function ProductForm({ visible, product, theme, onClose }) {
  const insets = useSafeAreaInsets();
  const { categoryOptions } = useCategories();
  const { taxOptions, isLoading: isLoadingTaxes } = useTaxes(visible);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    item_category_id: null,
    tax_id: null,
    image: null,
    item_type: PRODUCT_TYPE.VEGETARIAN,
    is_featured: FEATURED.NO,
    status: PRODUCT_STATUS.ACTIVE,
    caution: "",
    description: "",
    order: 1,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // ---------- Reset / Load product ----------
  useEffect(() => {
    if (!visible) return;

    if (product) {
      setFormData({
        name: product.name || "",
        price: String(product.price || ""),
        item_category_id:
          product.item_category_id || product.category_id || null,
        tax_id: product.tax_id || null,
        image: product.image || null,
        item_type: product.item_type || PRODUCT_TYPE.VEGETARIAN,
        is_featured: product.is_featured ?? FEATURED.NO,
        status: product.status || PRODUCT_STATUS.ACTIVE,
        caution: product.caution || product.precaution || "",
        description: product.description || "",
        order: product.order || 1,
      });
    } else {
      setFormData({
        name: "",
        price: "",
        item_category_id: null,
        tax_id: null,
        image: null,
        item_type: PRODUCT_TYPE.VEGETARIAN,
        is_featured: FEATURED.NO,
        status: PRODUCT_STATUS.ACTIVE,
        caution: "",
        description: "",
        order: 1,
      });
    }

    setErrors({});
  }, [product, visible]);

  // ---------- Validation ----------
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "El nombre es requerido";
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = "El precio debe ser mayor a 0";
    }

    if (!formData.item_category_id) {
      newErrors.item_category_id = "La categoría es requerida";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ---------- Submit ----------
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);

      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name.trim());
      formDataToSend.append("price", formData.price);
      formDataToSend.append(
        "item_category_id",
        formData.item_category_id.toString()
      );
      formDataToSend.append("item_type", String(formData.item_type));
      formDataToSend.append("is_featured", String(formData.is_featured));
      formDataToSend.append("status", String(formData.status));
      formDataToSend.append("order", String(formData.order));
      formDataToSend.append(
        "tax_id",
        formData.tax_id ? String(formData.tax_id) : ""
      );
      formDataToSend.append("description", formData.description.trim());
      formDataToSend.append("caution", formData.caution.trim());

      if (
        formData.image &&
        typeof formData.image === "object" &&
        formData.image.uri
      ) {
        formDataToSend.append("image", {
          uri: formData.image.uri,
          name: formData.image.uri.split("/").pop() || "image.jpg",
          type: formData.image.type || "image/jpeg",
        });
      }

      if (product) {
        await updateProduct(product.id, formDataToSend);
      } else {
        await createProduct(formDataToSend);
      }

      onClose(true);
    } catch (err) {
      console.error("Error saving product:", err);

      if (err.response?.data?.errors) {
        const formattedErrors = {};
        Object.entries(err.response.data.errors).forEach(
          ([key, value]) => (formattedErrors[key] = value[0] || value)
        );
        setErrors(formattedErrors);
      } else {
        setErrors({
          general:
            err.response?.data?.message ||
            "Error al guardar el producto",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={() => onClose(false)}
    >
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Text style={[styles.title, { color: theme.text }]}>
            {product ? "Editar Producto" : "Nuevo Producto"}
          </Text>

          <TouchableOpacity onPress={() => onClose(false)}>
            <Feather name="x" size={24} color={theme.icon} />
          </TouchableOpacity>
        </View>

        {/* Body */}
        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.bodyContent}
        >
          {errors.general && (
            <View style={styles.errorContainer}>
              <Feather name="alert-circle" size={16} color="#EF4444" />
              <Text style={styles.errorText}>{errors.general}</Text>
            </View>
          )}

          <View style={styles.row}>
            <View style={styles.field}>
              <FilterField
                label="NOMBRE"
                value={formData.name}
                onChangeText={(text) =>
                  setFormData((p) => ({ ...p, name: text }))
                }
                placeholder="Nombre del producto"
                theme={theme}
              />
              {errors.name && (
                <Text style={styles.fieldError}>{errors.name}</Text>
              )}
            </View>

            <View style={styles.field}>
              <FilterField
                label="PRECIO"
                value={formData.price}
                onChangeText={(text) =>
                  setFormData((p) => ({ ...p, price: text }))
                }
                placeholder="0.00"
                keyboardType="decimal-pad"
                theme={theme}
              />
              {errors.price && (
                <Text style={styles.fieldError}>{errors.price}</Text>
              )}
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.field}>
              <FilterDropdown
                label="CATEGORÍA"
                value={formData.item_category_id}
                onChange={(v) =>
                  setFormData((p) => ({ ...p, item_category_id: v }))
                }
                options={categoryOptions}
                placeholder="--"
                theme={theme}
              />
              {errors.item_category_id && (
                <Text style={styles.fieldError}>
                  {errors.item_category_id}
                </Text>
              )}
            </View>

            <View style={styles.field}>
              {isLoadingTaxes ? (
                <View style={styles.loadingContainer}>
                  <Text style={[styles.label, { color: theme.text }]}>
                    IMPUESTO (INCLUIDO)
                  </Text>
                  <ActivityIndicator size="small" color="#FF6B6B" />
                </View>
              ) : (
                <FilterDropdown
                  label="IMPUESTO (INCLUIDO)"
                  value={formData.tax_id}
                  onChange={(v) =>
                    setFormData((p) => ({ ...p, tax_id: v }))
                  }
                  options={taxOptions}
                  placeholder="--"
                  theme={theme}
                />
              )}
            </View>
          </View>

          <View style={styles.row}>
            <ImagePicker
              label="IMAGEN"
              value={formData.image}
              onChange={(image) =>
                setFormData((p) => ({ ...p, image }))
              }
              theme={theme}
            />

            <RadioGroup
              label="TIPO DE PRODUCTO"
              options={PRODUCT_TYPE_OPTIONS}
              value={formData.item_type}
              onChange={(v) =>
                setFormData((p) => ({ ...p, item_type: v }))
              }
              theme={theme}
            />
          </View>

          <View style={styles.row}>
            <RadioGroup
              label="ES DESTACADO"
              options={FEATURED_OPTIONS}
              value={formData.is_featured}
              onChange={(v) =>
                setFormData((p) => ({ ...p, is_featured: v }))
              }
              theme={theme}
            />

            <RadioGroup
              label="ESTADO"
              options={STATUS_OPTIONS}
              value={formData.status}
              onChange={(v) =>
                setFormData((p) => ({ ...p, status: v }))
              }
              theme={theme}
            />
          </View>

          <TextArea
            label="PRECAUCIÓN"
            value={formData.caution}
            onChangeText={(text) =>
              setFormData((p) => ({ ...p, caution: text }))
            }
            placeholder="Ingrese información de precaución..."
            theme={theme}
            maxLength={500}
            numberOfLines={4}
          />

          <TextArea
            label="DESCRIPCIÓN"
            value={formData.description}
            onChangeText={(text) =>
              setFormData((p) => ({ ...p, description: text }))
            }
            placeholder="Ingrese la descripción del producto..."
            theme={theme}
            maxLength={1000}
            numberOfLines={5}
          />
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
            style={[styles.cancelButton, { borderColor: theme.border }]}
            onPress={() => onClose(false)}
            disabled={isLoading}
          >
            <Feather name="x" size={18} color={theme.text} />
            <Text style={[styles.cancelButtonText, { color: theme.text }]}>
              Cerrar
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.saveButton,
              {
                backgroundColor: isLoading ? "#FCA5A5" : "#FF6B6B",
              },
            ]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Feather name="check" size={18} color="#FFF" />
                <Text style={styles.saveButtonText}>Guardar</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}