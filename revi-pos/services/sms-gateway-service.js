import api from './api';

/**
 * Servicio para gestionar las pasarelas SMS en settings
 */

/**
 * Obtener todas las pasarelas SMS
 */
export const getSmsGateways = async (params = {}) => {
  try {
    const response = await api.get('/admin/setting/sms-gateway', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Actualizar configuración de pasarela SMS
 */
export const updateSmsGateway = async (gatewayData) => {
  try {
    const response = await api.put('/admin/setting/sms-gateway', gatewayData);
    return response.data;
  } catch (error) {
    throw error;
  }
};
