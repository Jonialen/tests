import api from './api';

/**
 * Product Service
 * Handles all API calls related to products
 */

/**
 * Get product list with filters and pagination
 * @param {Object} params - Filter parameters
 * @param {number} params.paginate - 1 for paginated, 0 for all records
 * @param {number} params.page - Current page
 * @param {number} params.per_page - Items per page
 * @param {string} params.order_column - Column to order by (default: 'id')
 * @param {string} params.order_type - Order type ('asc' | 'desc')
 * @param {boolean} params.exclude_combo_category - Exclude combo categories
 * @param {string} params.name - Filter by product name
 * @param {number} params.category_id - Filter by category ID
 * @param {number} params.status - Filter by status (5: ACTIVE, 10: INACTIVE)
 * @returns {Promise<Object>}
 */
export const getProductList = async (params = {}) => {
  const queryParams = {
    paginate: params.paginate ?? 1,
    page: params.page ?? 1,
    per_page: params.per_page ?? 10,
    order_column: params.order_column ?? 'id',
    order_type: params.order_type ?? 'desc',
  };

  if (params.exclude_combo_category !== undefined) {
    queryParams.exclude_combo_category = params.exclude_combo_category;
  }

  if (params.name) {
    queryParams.name = params.name;
  }

  if (params.category_id !== null && params.category_id !== undefined) {
    queryParams.category_id = params.category_id;
  }

  if (params.status !== null && params.status !== undefined) {
    queryParams.status = params.status;
  }

  const response = await api.get('/admin/item', { params: queryParams });
  return response;
};

/**
 * Get product details by ID
 * @param {number} productId - Product ID
 * @returns {Promise<Object>}
 */
export const getProductDetail = async (productId) => {
  const response = await api.get(`/admin/item/show/${productId}`);
  return response.data || response
};

/**
 * Create a new product
 * @param {FormData} data - Product data (with images)
 * @returns {Promise<Object>}
 */
export const createProduct = async (data) => {
  const config = {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  };
  const response = await api.post('/admin/item', data, config);
  return response;
};

/**
 * Update an existing product (backend actually uses POST, not PUT)
 * @param {number} productId - Product ID
 * @param {FormData|Object} data - Product data
 * @returns {Promise<Object>}
 */
export const updateProduct = async (productId, data) => {
  if (data instanceof FormData) {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    const response = await api.post(`/admin/item/${productId}`, data, config);
    return response;
  }

  const response = await api.post(`/admin/item/${productId}`, data);
  return response;
};

/**
 * Delete a product
 * @param {number} productId - Product ID
 * @returns {Promise<Object>}
 */
export const deleteProduct = async (productId) => {
  const response = await api.delete(`/admin/item/${productId}`);
  return response;
};


/**
 * Update an existing product
 */
export const updateProductInside = async (productId, data) => {
  const response = await api.put(`/admin/item/${productId}`, data);
  return response.data || response;
};

/**
 * Get product recipes
 * @param {number} productId - Product ID
 * @returns {Promise<Object>}
 */
export const getProductRecipes = async (productId) => {
  const response = await api.get(`/admin/item/recipe/${productId}`);
  return response.data || response;
};

/**
 * Add recipes to product
 * @param {number} productId - Product ID
 * @param {Array} recipes - Array of {recipe_id, quantity}
 * @returns {Promise<Object>}
 */
export const addRecipesToProduct = async (productId, recipes) => {
  const response = await api.post(`/admin/item/recipe/${productId}`, {
    recipes,
  });
  return response.data || response;
};

/**
 * Delete recipe from product
 * @param {number} productId - Product ID
 * @param {number} recipeId - Recipe ID
 * @returns {Promise<Object>}
 */
export const deleteRecipeFromProduct = async (productId, recipeId) => {
  const response = await api.delete(
    `/admin/item/recipe/${productId}/${recipeId}`
  );
  return response.data || response;
};