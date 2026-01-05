// services/addon-service.js
import api from './api';

/**
 * Get all addon categories (for dropdowns/selectors)
 * @returns {Promise<Object>}
 */
export const getAddonCategories = async () => {
  const response = await api.get('/admin/category-complement');
  return response.data || response;
};

/**
 * Get all complements (non-mandatory)
 * @param {Object} params - Filter parameters
 * @returns {Promise<Object>}
 */
export const getComplements = async (params = {}) => {
  const queryParams = {
    paginate: params.paginate ?? 0,
    status: params.status ?? 5,
    ...params,
  };
  
  const response = await api.get('/admin/complement', {
    params: queryParams,
  });
  
  return response.data || response;
};

/**
 * Get all recipes (for recipe selector)
 * @param {Object} params - Filter parameters
 * @returns {Promise<Object>}
 */
export const getRecipes = async (params = {}) => {
  const queryParams = {
    paginate: params.paginate ?? 0,
    status: params.status ?? 5,
    ...params,
  };
  
  const response = await api.get('/admin/recipe', { params: queryParams });
  
  // Manejar la respuesta que puede venir como {data: [...]} o directamente como array
  if (response.data) {
    return Array.isArray(response.data) ? response.data : response.data.data || [];
  }
  
  return Array.isArray(response) ? response : [];
};

/**
 * Update product addons (complements and recipes)
 * @param {number} productId - Product ID
 * @param {Object} productData - Product data including complements and recipes
 * @returns {Promise<Object>}
 */
export const updateProductAddons = async (productId, productData) => {
  const response = await api.put(`/admin/item/${productId}`, productData);
  return response.data || response;
};