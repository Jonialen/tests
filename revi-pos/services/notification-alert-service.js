import api from './api';

/**
 * Servicio para gestionar las alertas de notificaciones en settings
 */

/**
 * Obtener todas las alertas de notificación
 */
export const getNotificationAlerts = async () => {
  try {
    const response = await api.get('/admin/setting/notification-alert');
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar las alertas de notificación
 */
export const updateNotificationAlerts = async (notifications) => {
  try {
    const response = await api.put('/admin/setting/notification-alert', { notifications });
    return response.data;
  } catch (error) {
    throw error;
  }
};
