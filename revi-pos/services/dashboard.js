import api from './api';

/**
 * Servicios para el dashboard
 * Maneja todas las llamadas API relacionadas con el dashboard
 */

/**
 * Formatear la fecha a YYYY-MM-DD
 * @param {Date} date
 * @returns {string}
 */

const formatDate = (date) => {
    if (!date) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Obtener ventas totales para un rango de fechas
 * @param {Object} params
 * @param {Date | null} params.first_date - Fecha de inicio
 * @param {Date | null} params.last_date - Fecha de fin
 * @returns {Promise<Object>}
 */
export const getTotalSales = async ({ first_date, last_date }) => {
    const params = {};

    if (first_date) {
        params.first_date = formatDate(first_date);
    }

    if (last_date) {
        params.last_date = formatDate(last_date);
    }

    return api.get('/admin/dashboard/total-sales', { params });
};

/**
 * Obtener órdenes totales para un rango de fechas
 * @param {Object} params
 * @param {Date|null} params.first_date - Fecha de inicio
 * @param {Date|null} params.last_date - Fecha de fin
 * @returns {Promise<Object>}
 */
export const getTotalOrders = async ({ first_date, last_date}) => {
    const params = {};

    if (first_date) {
        params.first_date = formatDate(first_date);
    }

    if (last_date) {
        params.last_date = formatDate(last_date);
    }

    return api.get('/admin/dashboard/total-orders', { params });
};

/**
 * Obtener métricas adicionales del dashboard
 * @param {Object} params
 * @param {Date|null} params.first_date - Fecha de inicio
 * @param {Date|null} params.last_date - Fecha de fin
 * @param {number|null} params.branch_id - ID de la sucursal (opcional)
 * @returns {Promise<Object>}
 */
export const getAdditionalMetrics = async ({ first_date, last_date, branch_id }) => {
    const params = {};

    if (first_date) {
        params.first_date = formatDate(first_date);
    }

    if (last_date) {
        params.last_date = formatDate(last_date);
    }

    if (branch_id) {
        params.branch_id = branch_id;
    }

    return api.get('/admin/dashboard/additional-metrics', { params });
};

/**
 * Obtener resumen de ventas con datos por día
 * @param {Object} params
 * @param {Date|null} params.first_date - Fecha de inicio
 * @param {Date|null} params.last_date - Fecha de fin
 * @returns {Promise<Object>}
 */
export const getSalesSummary = async ({ first_date, last_date }) => {
    const params = {};

    if (first_date) {
        params.first_date = formatDate(first_date);
    }

    if (last_date) {
        params.last_date = formatDate(last_date);
    }

    return api.get('/admin/dashboard/sales-summary', { params });
};

/**
 * Obtener estadísticas de clientes por hora
 * @param {Object} params
 * @param {Date|null} params.first_date - Fecha de inicio
 * @param {Date|null} params.last_date - Fecha de fin
 * @returns {Promise<Object>}
 */
export const getCustomerStats = async ({ first_date, last_date }) => {
    const params = {};

    if (first_date) {
        params.first_date = formatDate(first_date);
    }

    if (last_date) {
        params.last_date = formatDate(last_date);
    }

    return api.get('/admin/dashboard/customer-states', { params });
};

/**
 * Obtener los items más populares
 * @returns {Promise<Object>}
 */
export const getMostPopularItems = async () => {
    return api.get('/admin/dashboard/popular-items');
}