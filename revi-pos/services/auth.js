import api, { setAuthToken, clearAuthToken } from './api';

/**
 * Validar formato de email
 */
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Servicio de autenticación
 */
export const authService = {
  /**
   * Login - no necesita token previo
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise} Respuesta con token y datos del usuario
   */
  login: async (email, password) => {
    // Validaciones del lado del cliente
    const errors = {};
    
    if (!email || !email.trim()) {
      errors.email = ['El campo email es requerido'];
    } else if (email.length > 255) {
      errors.email = ['El email no debe exceder 255 caracteres'];
    } else if (!validateEmail(email)) {
      errors.email = ['El formato del email no es válido'];
    }
    
    if (!password || !password.trim()) {
      errors.password = ['El campo contraseña es requerido'];
    } else if (password.length < 6) {
      errors.password = ['La contraseña debe tener al menos 6 caracteres'];
    }
    
    if (Object.keys(errors).length > 0) {
      const validationError = new Error('Validación fallida');
      validationError.response = {
        status: 422,
        data: { errors }
      };
      throw validationError;
    }

    try {
      const response = await api.post('/auth/login', {
        email: email.trim(),
        password: password.trim(),
      });

      // Si el login es exitoso, guardar el token
      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      return response.data;
    } catch (error) {
      // Re-lanzar el error para que el componente lo maneje
      throw error;
    }
  },

  /**
   * Logout - limpia el token y cierra sesión en el servidor
   */
  logout: async () => {
    try {
      // Llamar al endpoint de logout en el servidor
      await api.post('/auth/logout');
      
      // Limpiar el token local
      await clearAuthToken();
    } catch (error) {
      // Aunque falle la petición, limpiar el token local
      await clearAuthToken();
      throw error;
    }
  },
};

export default authService;
