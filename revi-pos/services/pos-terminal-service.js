import api from './api';

/**
 * Servicio para gestionar terminales POS
 */

/**
 * Obtener todas las terminales POS
 */
export const getPosTerminals = async (params = {}) => {
  try {
    const response = await api.get('/admin/pos-terminals', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Obtener una terminal POS por ID
 */
export const getPosTerminalById = async (id) => {
  try {
    const response = await api.get(`/admin/pos-terminals/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Crear una nueva terminal POS
 */
export const createPosTerminal = async (terminalData) => {
  try {
    const response = await api.post('/admin/pos-terminals', terminalData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar una terminal POS existente
 */
export const updatePosTerminal = async (id, terminalData) => {
  try {
    const response = await api.put(`/admin/pos-terminals/${id}`, terminalData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar una terminal POS
 */
export const deletePosTerminal = async (id) => {
  try {
    const response = await api.delete(`/admin/pos-terminals/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
