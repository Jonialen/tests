import api from './api';

/**
 * Servicio para gestionar las monedas (currencies) en settings
 */

/**
 * Obtener todas las monedas con paginación y filtros
 */
export const getCurrencies = async (params = {}) => {
  try {
    const response = await api.get('/admin/setting/currency', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Obtener una moneda por ID
 */
export const getCurrencyById = async (id) => {
  try {
    const response = await api.get(`/admin/setting/currency/show/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Crear una nueva moneda
 */
export const createCurrency = async (currencyData) => {
  try {
    const response = await api.post('/admin/setting/currency', currencyData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar una moneda existente
 */
export const updateCurrency = async (id, currencyData) => {
  try {
    const response = await api.put(`/admin/setting/currency/${id}`, currencyData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar una moneda
 */
export const deleteCurrency = async (id) => {
  try {
    const response = await api.delete(`/admin/setting/currency/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
