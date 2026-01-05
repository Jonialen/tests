import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuración de la API Key
const API_KEY = '';

// Token en memoria para acceso rápido
let authToken = null;

// Crear instancia de axios con configuración base
const api = axios.create({
  baseURL: 'https://prod.getreviguatemala.com/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'x-api-key': API_KEY,
  },
});

// Función para guardar el token
export const setAuthToken = async (token) => {
  authToken = token;
  if (token) {
    await AsyncStorage.setItem('authToken', token);
  } else {
    await AsyncStorage.removeItem('authToken');
  }
};

// Función para obtener el token guardado
export const getAuthToken = async () => {
  if (!authToken) {
    authToken = await AsyncStorage.getItem('authToken');
  }
  return authToken;
};

// Función para limpiar el token
export const clearAuthToken = async () => {
  authToken = null;
  await AsyncStorage.removeItem('authToken');
};

// Interceptor para requests - agrega el token si existe
api.interceptors.request.use(
  async (config) => {
    const token = await getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para responses
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    // Si el token expiró o es inválido (401), limpiar el token automáticamente
    if (error.response?.status === 401) {
      await clearAuthToken();
    }
    
    if (__DEV__ && !error.response) {
      // Solo errores de red o configuración
      console.error('Error de conexión:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export default api;
