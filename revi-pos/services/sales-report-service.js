import api from './api';

/**
 * Sales Report Service
 * Handles all API calls related to sales reports
 */

/**
 * Format date to YYYY-MM-DD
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
 * Get sales report list with filters
 * @param {Object} params - Filter parameters
 * @param {number} params.paginate - 1 for paginated, 0 for all records
 * @param {number} params.page - Current page
 * @param {number} params.per_page - Items per page
 * @param {string} params.order_column - Column to order by
 * @param {string} params.order_by - Order type ('asc' | 'desc')
 * @param {string} params.order_serial_no - Order ID filter
 * @param {number} params.status - Order status filter
 * @param {number} params.payment_status - Payment status filter
 * @param {number} params.payment_method - Payment method filter (positive for gateway, negative for POS)
 * @param {Date|string} params.from_date - Start date
 * @param {Date|string} params.to_date - End date
 * @param {number} params.source - Order source filter (10=WEB, 15=POS, 20=APP)
 * @returns {Promise<Object>}
 */
export const getSalesReportList = async (params = {}) => {
  const queryParams = {
    paginate: params.paginate ?? 1,
    page: params.page ?? 1,
    per_page: params.per_page ?? 10,
    order_column: params.order_column ?? 'id',
    order_by: params.order_by ?? 'desc',
  };

  if (params.order_serial_no) {
    queryParams.order_serial_no = params.order_serial_no;
  }

  if (params.status !== null && params.status !== undefined) {
    queryParams.status = params.status;
  }

  if (params.payment_status !== null && params.payment_status !== undefined) {
    queryParams.payment_status = params.payment_status;
  }

  if (params.payment_method !== null && params.payment_method !== undefined) {
    queryParams.payment_method = params.payment_method;
  }

  if (params.from_date) {
    queryParams.from_date = typeof params.from_date === 'string'
      ? params.from_date
      : formatDate(params.from_date);
  }

  if (params.to_date) {
    queryParams.to_date = typeof params.to_date === 'string'
      ? params.to_date
      : formatDate(params.to_date);
  }

  if (params.source !== null && params.source !== undefined) {
    queryParams.source = params.source;
  }

  return api.get('/admin/sales-report', { params: queryParams });
};

/**
 * Get sales report overview/summary
 * @param {Object} params - Filter parameters
 * @param {string} params.from_date - Start date
 * @param {string} params.to_date - End date
 * @param {number} params.status - Order status filter
 * @param {number} params.payment_status - Payment status filter
 * @param {number} params.payment_method - Payment method filter
 * @param {number} params.source - Order source filter
 * @returns {Promise<Object>}
 */
export const getSalesReportOverview = async (params = {}) => {
  const queryParams = {};

  if (params.from_date) {
    queryParams.from_date = typeof params.from_date === 'string'
      ? params.from_date
      : formatDate(params.from_date);
  }

  if (params.to_date) {
    queryParams.to_date = typeof params.to_date === 'string'
      ? params.to_date
      : formatDate(params.to_date);
  }

  if (params.status !== null && params.status !== undefined) {
    queryParams.status = params.status;
  }

  if (params.payment_status !== null && params.payment_status !== undefined) {
    queryParams.payment_status = params.payment_status;
  }

  if (params.payment_method !== null && params.payment_method !== undefined) {
    queryParams.payment_method = params.payment_method;
  }

  if (params.source !== null && params.source !== undefined) {
    queryParams.source = params.source;
  }

  return api.get('/admin/sales-report/overview', { params: queryParams });
};

/**
 * Export sales report to Excel
 * @param {Object} params - Filter parameters (same as getSalesReportList)
 * @returns {Promise<Blob>}
 */
export const exportSalesReportExcel = async (params = {}) => {
  const queryParams = {};

  if (params.order_serial_no) {
    queryParams.order_serial_no = params.order_serial_no;
  }

  if (params.status !== null && params.status !== undefined) {
    queryParams.status = params.status;
  }

  if (params.payment_status !== null && params.payment_status !== undefined) {
    queryParams.payment_status = params.payment_status;
  }

  if (params.payment_method !== null && params.payment_method !== undefined) {
    queryParams.payment_method = params.payment_method;
  }

  if (params.from_date) {
    queryParams.from_date = typeof params.from_date === 'string'
      ? params.from_date
      : formatDate(params.from_date);
  }

  if (params.to_date) {
    queryParams.to_date = typeof params.to_date === 'string'
      ? params.to_date
      : formatDate(params.to_date);
  }

  if (params.source !== null && params.source !== undefined) {
    queryParams.source = params.source;
  }

  return api.get('/admin/sales-report/export', {
    params: queryParams,
    responseType: 'blob',
  });
};

/**
 * Export sales report to PDF
 * @param {Object} params - Filter parameters (same as getSalesReportList)
 * @returns {Promise<Blob>}
 */
export const exportSalesReportPDF = async (params = {}) => {
  const queryParams = {};

  if (params.order_serial_no) {
    queryParams.order_serial_no = params.order_serial_no;
  }

  if (params.status !== null && params.status !== undefined) {
    queryParams.status = params.status;
  }

  if (params.payment_status !== null && params.payment_status !== undefined) {
    queryParams.payment_status = params.payment_status;
  }

  if (params.payment_method !== null && params.payment_method !== undefined) {
    queryParams.payment_method = params.payment_method;
  }

  if (params.from_date) {
    queryParams.from_date = typeof params.from_date === 'string'
      ? params.from_date
      : formatDate(params.from_date);
  }

  if (params.to_date) {
    queryParams.to_date = typeof params.to_date === 'string'
      ? params.to_date
      : formatDate(params.to_date);
  }

  if (params.source !== null && params.source !== undefined) {
    queryParams.source = params.source;
  }

  return api.get('/admin/sales-report/pdf', {
    params: queryParams,
    responseType: 'blob',
  });
};
