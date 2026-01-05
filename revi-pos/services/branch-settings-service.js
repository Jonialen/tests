import api from './api';

/**
 * Servicio para gestionar las sucursales (branches) en settings
 */

/**
 * Obtener todas las sucursales con paginación y filtros
 */
export const getBranches = async (params = {}) => {
  try {
    const response = await api.get('/admin/setting/branch', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Obtener una sucursal por ID
 */
export const getBranchById = async (id) => {
  try {
    const response = await api.get(`/admin/setting/branch/show/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Crear una nueva sucursal
 */
export const createBranch = async (branchData) => {
  try {
    const response = await api.post('/admin/setting/branch', branchData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar una sucursal existente
 */
export const updateBranch = async (id, branchData) => {
  try {
    const response = await api.put(`/admin/setting/branch/${id}`, branchData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar una sucursal
 */
export const deleteBranch = async (id) => {
  try {
    const response = await api.delete(`/admin/setting/branch/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
