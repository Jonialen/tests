import api from "./api";

/**
 * Servicio de Complementos
 * Maneja todas las llamdas al API relacionadas con los complementos
 */

/**
 * Obtiene la lista de complementos con filtros
 * @param {Object} params - Parámetros de filtrado
 * @param {number} params.paginate - 1 para paginar, 0 para obtener todos los registros (default: 1)
 * @param {number} params.page - Página actual (default: 1)
 * @param {number} params.per_page - Items por página (default: 10)
 * @param {string} params.order_column - Columna para ordenar (default: 'id')
 * @param {string} params.order_type - Tipo de orden ('asc' | 'desc', default: 'asc')
 * @param {string} params.name - Filtro por nombre (búsqueda con LIKE)
 * @param {number} params.price - Filtro por precio (match exacto)
 * @param {number} params.category_id - Filtro por ID de categoría
 * @param {number} params.status - Filtro por estado (5: ACTIVE, 10: INACTIVE)
 * @returns {Promise<Object>}
 */
export const getComplements = async (params = {}) => {
  const queryParams = {
    paginate: params.paginate ?? 1,
    page: params.page ?? 1,
    per_page: params.per_page ?? 10,
    order_column: params.order_column ?? "id",
    order_type: params.order_type ?? "asc",
  };

  if (params.name) {
    queryParams.name = params.name;
  }

  if (params.price !== null && params.price !== undefined) {
    queryParams.price = params.price;
  }

  if (params.category_id !== null && params.category_id !== undefined) {
    queryParams.category_id = params.category_id;
  }

  if (params.status !== null && params.status !== undefined) {
    queryParams.status = params.status;
  }

  return api.get("/admin/complement", { params: queryParams });
};

/**
 * Obtener un complemento por ID
 * @param {number} id - ID del complemento
 * @returns {Promise<Object>}
 */
export const getComplementById = async (id) => {
  try {
    const response = await api.get(`/admin/complement/show/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Crear un nuevo complemento
 * @param {Object} data - Datos del complemento
 * @param {string} data.name - Nombre (requerido, max 190 chars, único)
 * @param {number} data.price - Precio (requerido, mínimo 0)
 * @param {number} data.status - Estado (5: ACTIVE, 10: INACTIVE)
 * @param {number[]} data.categories - IDs de categorías asociadas (requerido, mínimo 1)
 * @param {string} data.description - Descripción (opcional, max 900 chars)
 * @returns {Promise<Object>}
 */
export const createComplement = async (data) => {
  try {
    const response = await api.post("/admin/complement", data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar un complemento existente
 * @param {number} id - ID del complemento para actualizar
 * @param {Object} data - Datos del complemento
 * @param {string} data.name - Nombre (requerido, max 190 chars, único)
 * @param {number} data.price - Precio (requerido, mínimo 0)
 * @param {number} data.status - Estado (5: ACTIVE, 10: INACTIVE)
 * @param {number[]} data.categories - IDs de categorías asociadas (requerido, minimo 1 si se provee)
 * @param {string} data.description - Descripción (opcional, max 900 chars)
 * @returns {Promise<Object>}
 */
export const updateComplement = async (id, data) => {
  try {
    const response = await api.put(`/admin/complement/${id}`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Eliminar un complemento
 * @param {number} id - ID del complemento a eliminar
 * @returns {Promise<void>}
 */
export const deleteComplement = async (id) => {
  try {
    const response = await api.delete(`/admin/complement/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
