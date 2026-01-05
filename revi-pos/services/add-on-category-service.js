import api from './api';

/**
 * Get all add-on categories
 */
export const getAddOnCategories = async () => {
  try {
    const response = await api.get('/admin/category-complement');
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get add-on category by ID
 */
export const getAddOnCategoryById = async (id) => {
  try {
    const response = await api.get(`/admin/category-complement/show/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Create new add-on category
 */
export const createAddOnCategory = async (data) => {
  try {
    const response = await api.post('/admin/category-complement', data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update add-on category
 */
export const updateAddOnCategory = async (id, data) => {
  try {
    const response = await api.put(`/admin/category-complement/${id}`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete add-on category
 */
export const deleteAddOnCategory = async (id) => {
  try {
    const response = await api.delete(`/admin/category-complement/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
