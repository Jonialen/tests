import api from './api';

/**
 * Servicio para gestionar los impuestos (taxes) en settings
 */

/**
 * Obtener todos los impuestos
 */
export const getTaxes = async (params = {}) => {
  try {
    const response = await api.get('/admin/setting/tax', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Obtener un impuesto por ID
 */
export const getTaxById = async (id) => {
  try {
    const response = await api.get(`/admin/setting/tax/show/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Crear un nuevo impuesto
 */
export const createTax = async (taxData) => {
  try {
    const response = await api.post('/admin/setting/tax', taxData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar un impuesto existente
 */
export const updateTax = async (id, taxData) => {
  try {
    const response = await api.put(`/admin/setting/tax/${id}`, taxData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar un impuesto
 */
export const deleteTax = async (id) => {
  try {
    const response = await api.delete(`/admin/setting/tax/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
