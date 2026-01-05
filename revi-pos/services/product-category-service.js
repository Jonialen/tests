import api from './api';

/**
 * Get all product categories
 */
export const getProductCategories = async (params = {}) => {
  try {
    const response = await api.get('/admin/setting/item-category', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get product category by ID
 */
export const getProductCategoryById = async (id) => {
  try {
    const response = await api.get(`/admin/setting/item-category/show/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Create new product category
 */
export const createProductCategory = async (data) => {
  try {
    const config = {};
    // Si es FormData, cambiar el Content-Type
    if (data instanceof FormData) {
      config.headers = {
        'Content-Type': 'multipart/form-data',
      };
    }
    const response = await api.post('/admin/setting/item-category', data, config);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update product category
 */
export const updateProductCategory = async (id, data) => {
  try {
    let payload = data;
    const config = {};
    
    // Si es FormData, agregar _method y cambiar el Content-Type
    if (data instanceof FormData) {
      data.append('_method', 'PUT');
      config.headers = {
        'Content-Type': 'multipart/form-data',
      };
    } else {
      payload = {
        ...data,
        _method: 'PUT'
      };
    }
    
    const response = await api.post(`/admin/setting/item-category/${id}`, payload, config);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete product category
 */
export const deleteProductCategory = async (id) => {
  try {
    const response = await api.delete(`/admin/setting/item-category/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
