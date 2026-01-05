// services/product-helper.js
import { updateProductInside } from "./product-service";

/**
 * Prepare product data for update
 */
export const prepareProductDataForUpdate = (product) => {
  // Extraer solo los IDs de los complementos opcionales
  const complementIds = Array.isArray(product.complements)
    ? product.complements.map((comp) =>
        typeof comp === "object" ? comp.id : comp
      )
    : [];

  // Preparar complementos obligatorios en el formato correcto
  const complementos_obligatorios = Array.isArray(
    product.mandatory_complements
  )
    ? product.mandatory_complements.map((addon) => ({
        id: addon.category_id,
        cantidad: addon.quantity || 1,
      }))
    : [];

  return {
    name: product.name,
    item_category_id: product.item_category_id,
    tax_id: product.tax_id,
    item_type: product.item_type,
    price: product.price,
    is_featured: product.is_featured,
    description: product.description || "",
    caution: product.caution || "",
    status: product.status,
    order: product.order || 0,
    complements: complementIds,
    complementos_obligatorios,
  };
};

/**
 * Add mandatory addon to product
 */
export const addMandatoryAddonToProduct = async (
  product,
  categoryId,
  quantity = 1
) => {
  const productData = prepareProductDataForUpdate(product);

  // Verificar si ya existe
  const exists = productData.complementos_obligatorios.find(
    (a) => a.id === categoryId
  );
  if (exists) {
    throw new Error(
      "Este complemento obligatorio ya existe en el producto"
    );
  }

  productData.complementos_obligatorios = [
    ...productData.complementos_obligatorios,
    { id: categoryId, cantidad: quantity },
  ];

  return updateProductInside(product.id, productData);
};

/**
 * Remove mandatory addon from product
 */
export const removeMandatoryAddonFromProduct = async (
  product,
  categoryId
) => {
  const productData = prepareProductDataForUpdate(product);

  productData.complementos_obligatorios =
    productData.complementos_obligatorios.filter(
      (addon) => addon.id !== categoryId
    );

  return updateProductInside(product.id, productData);
};

/**
 * Add optional complement to product
 */
export const addComplementToProduct = async (product, complementId) => {
  const productData = prepareProductDataForUpdate(product);

  // Verificar si ya existe
  if (productData.complements.includes(complementId)) {
    throw new Error("Este complemento ya existe en el producto");
  }

  productData.complements = [...productData.complements, complementId];

  return updateProductInside(product.id, productData);
};

/**
 * Remove optional complement from product
 */
export const removeComplementFromProduct = async (
  product,
  complementId
) => {
  const productData = prepareProductDataForUpdate(product);

  productData.complements = productData.complements.filter(
    (id) => id !== complementId
  );

  return updateProductInside(product.id, productData);
};

/**
 * Add multiple complements to product
 */
export const addMultipleComplementsToProduct = async (
  product,
  complementIds
) => {
  const productData = prepareProductDataForUpdate(product);

  // Agregar los nuevos complementos sin duplicados
  const newComplements = complementIds.filter(
    (id) => !productData.complements.includes(id)
  );

  productData.complements = [...productData.complements, ...newComplements];

  return updateProductInside(product.id, productData);
};