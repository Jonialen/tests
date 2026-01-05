// @/constants/product.js

export const PRODUCT_STATUS = {
  ACTIVE: 5,
  INACTIVE: 10,
};

export const PRODUCT_TYPE = {
  VEGETARIAN: 5,
  NON_VEGETARIAN: 10,
};

export const FEATURED = {
  YES: 5,
  NO: 10,
};

export const STATUS_LABELS = {
  5: "Activo",
  10: "Inactivo",
};

export const PRODUCT_TYPE_OPTIONS = [
  { value: 5, label: "Vegetariano" },
  { value: 10, label: "No Vegetariano" },
];

export const FEATURED_OPTIONS = [
  { value: 5, label: "Sí" },
  { value: 10, label: "No" },
];

export const STATUS_OPTIONS = [
  { value: PRODUCT_STATUS.ACTIVE, label: "Activo" },
  { value: PRODUCT_STATUS.INACTIVE, label: "Inactivo" },
];