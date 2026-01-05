import api from './api';

/**
 * Servicio para gestionar roles y permisos en settings
 */

/**
 * Obtener todos los roles
 */
export const getRoles = async (params = {}) => {
  try {
    const response = await api.get('/admin/setting/role', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Obtener un rol por ID
 */
export const getRoleById = async (id) => {
  try {
    const response = await api.get(`/admin/setting/role/show/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Crear un nuevo rol
 */
export const createRole = async (roleData) => {
  try {
    const response = await api.post('/admin/setting/role', roleData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar un rol existente
 */
export const updateRole = async (id, roleData) => {
  try {
    const response = await api.put(`/admin/setting/role/${id}`, roleData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar un rol
 */
export const deleteRole = async (id) => {
  try {
    const response = await api.delete(`/admin/setting/role/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Obtener permisos de un rol
 */
export const getRolePermissions = async (roleId) => {
  try {
    const response = await api.get(`/admin/setting/permission/${roleId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar permisos de un rol
 */
export const updateRolePermissions = async (roleId, permissionsData) => {
  try {
    const response = await api.put(`/admin/setting/permission/${roleId}`, permissionsData);
    return response.data;
  } catch (error) {
    throw error;
  }
};
