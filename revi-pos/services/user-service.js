import CookieManager from '@react-native-cookies/cookies';
import api from './api';

const API_BASE_URL = api.defaults.baseURL ?? '';
const API_HOST = API_BASE_URL.replace(/\/api\/?$/, '');

const USERS_ENDPOINT = '/admin/users';

const CATEGORY_ENDPOINTS = [
  { endpoint: '/admin/customer', fallbackRole: 'Cliente' },
  { endpoint: '/admin/employee', fallbackRole: 'Empleado' },
  { endpoint: '/admin/administrator', fallbackRole: 'Administrador' },
  { endpoint: '/admin/waiter', fallbackRole: 'Mesero' },
  { endpoint: '/admin/chef', fallbackRole: 'Chef' },
];

const ROLE_ENDPOINTS = {
  administrador: {
    endpoint: '/admin/administrator',
    changePasswordEndpoint: '/admin/administrator/change-password',
    changeImageEndpoint: '/admin/administrator/change-image',
  },
  admin: {
    endpoint: '/admin/administrator',
    changePasswordEndpoint: '/admin/administrator/change-password',
    changeImageEndpoint: '/admin/administrator/change-image',
  },
  cliente: {
    endpoint: '/admin/customer',
    changePasswordEndpoint: '/admin/customer/change-password',
    changeImageEndpoint: '/admin/customer/change-image',
  },
  customer: {
    endpoint: '/admin/customer',
    changePasswordEndpoint: '/admin/customer/change-password',
    changeImageEndpoint: '/admin/customer/change-image',
  },
  empleado: {
    endpoint: '/admin/employee',
    changePasswordEndpoint: '/admin/employee/change-password',
    changeImageEndpoint: '/admin/employee/change-image',
    requiresRoleId: true,
  },
  employee: {
    endpoint: '/admin/employee',
    changePasswordEndpoint: '/admin/employee/change-password',
    changeImageEndpoint: '/admin/employee/change-image',
    requiresRoleId: true,
  },
  mesero: {
    endpoint: '/admin/waiter',
    changePasswordEndpoint: '/admin/waiter/change-password',
    changeImageEndpoint: '/admin/waiter/change-image',
  },
  waiter: {
    endpoint: '/admin/waiter',
    changePasswordEndpoint: '/admin/waiter/change-password',
    changeImageEndpoint: '/admin/waiter/change-image',
  },
  chef: {
    endpoint: '/admin/chef',
    changePasswordEndpoint: '/admin/chef/change-password',
    changeImageEndpoint: '/admin/chef/change-image',
  },
};

const extractUsers = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.users)) return payload.users;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
};

const EMPLOYEE_ROLE_MAP = {
  'POS Operator': 'Empleado',
  'POS operator': 'Empleado',
  'pos operator': 'Empleado',
  'Branch Manager': 'Empleado',
  'branch manager': 'Empleado',
  BranchManager: 'Empleado',
  'OSS': 'Empleado',
  oss: 'Empleado',
  'Operations Support Specialist': 'Empleado',
  'Staff': 'Empleado',
  staff: 'Empleado',
  'Stuff': 'Empleado',
  stuff: 'Empleado',
};

const normalizeRole = (userRole, fallbackRole) => {
  if (!userRole) return fallbackRole;
  const normalized = userRole.toLowerCase();
  if (normalized === 'admin' || normalized === 'administrator') {
    return 'Administrador';
  }

  const mapped = EMPLOYEE_ROLE_MAP[userRole] ?? EMPLOYEE_ROLE_MAP[userRole?.trim()];
  if (mapped) {
    return mapped;
  }

  return userRole;
};

const resolveDeleteEndpointForRole = (role) => {
  const config = resolveRoleConfig(role);
  return config?.endpoint ?? null;
};

const normalizeUser = (user, fallbackRole, sourceEndpoint) => {
  if (!user) return null;
  const firstName = user.first_name ?? user.firstName ?? '';
  const lastName = user.last_name ?? user.lastName ?? '';
  const fullName = (user.name ?? `${firstName} ${lastName}`.trim()).trim() || 'Usuario';
  const rawRole = user.role ?? fallbackRole;
  const role = normalizeRole(rawRole, fallbackRole);
  const displayRole = role === 'Empleado' && rawRole ? rawRole : role;
  const deleteEndpoint = sourceEndpoint ?? resolveDeleteEndpointForRole(role);

  return {
    id: user.id ?? user.user_id ?? `${fallbackRole}-${user.email ?? user.username ?? fullName}`,
    name: fullName,
    role,
    displayRole,
    email: user.email ?? user.username ?? 'sin-correo@revi.com',
    phone: user.phone ?? user.number ?? 'Sin teléfono',
    active: typeof user.active === 'boolean' ? user.active : user.status !== 10,
    image: user.image ?? null,
    raw: user,
    deleteEndpoint,
  };
};

const resolveRoleConfig = (role) => {
  if (!role) return null;
  const normalized = role.toString().toLowerCase();
  if (ROLE_ENDPOINTS[normalized]) {
    return ROLE_ENDPOINTS[normalized];
  }
  return ROLE_ENDPOINTS.empleado;
};

const ensureCsrfToken = async () => {
  if (!API_HOST) {
    return null;
  }
  try {
    await fetch(`${API_HOST}/sanctum/csrf-cookie`, {
      method: 'GET',
      credentials: 'include',
    });
    const cookies = await CookieManager.get(API_HOST);
    const rawValue = cookies?.['XSRF-TOKEN']?.value ?? cookies?.['XSRF-TOKEN'];
    return rawValue ? decodeURIComponent(rawValue) : null;
  } catch (error) {
    if (__DEV__) {
      console.error('Error obteniendo CSRF token', error);
    }
    return null;
  }
};

/**
 * Service layer for the Users API.
 * All requests leverage the shared axios client that already injects the auth token header.
 */
export const userService = {
  /**
   * Resolve the API endpoint used for create/update/delete based on the role.
   */
  resolveDeleteEndpoint(role) {
    return resolveDeleteEndpointForRole(role);
  },
  /**
   * Fetch a paginated list of users.
   * @param {object} [params] Optional query params like page, search, etc.
   */
  async list(params = {}) {
    const response = await api.get(USERS_ENDPOINT, { params });
    return response.data;
  },

  /**
   * Fetch all user categories defined by the API and merge them alphabetically.
   */
  async listAllCategories(branchId) {
    const config = branchId ? { params: { branch_id: branchId } } : undefined;
    const requests = CATEGORY_ENDPOINTS.map(async ({ endpoint, fallbackRole }) => {
      const response = await api.get(endpoint, config);
      const users = extractUsers(response.data).map((user) => normalizeUser(user, fallbackRole, endpoint));
      return users.filter(Boolean);
    });

    const results = await Promise.all(requests);
    return results
      .flat()
      .sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
  },

  /**
   * Fetch only user categories that the user has permission to view.
   */
  async listAllCategoriesWithPermissions(branchId, permissions) {
    const config = branchId ? { params: { branch_id: branchId } } : undefined;
    
    // Filtrar endpoints según permisos
    const allowedEndpoints = CATEGORY_ENDPOINTS.filter(({ fallbackRole }) => {
      const role = fallbackRole.toLowerCase();
      if (role === 'administrador') return permissions.administrators?.show;
      if (role === 'cliente') return permissions.customers?.show;
      if (role === 'empleado') return permissions.employees?.show;
      if (role === 'chef') return permissions.chefs?.show;
      // Mesero por defecto lo incluimos si tiene permiso de empleados
      if (role === 'mesero') return permissions.employees?.show;
      return false;
    });

    if (allowedEndpoints.length === 0) {
      return [];
    }

    const requests = allowedEndpoints.map(async ({ endpoint, fallbackRole }) => {
      try {
        const response = await api.get(endpoint, config);
        const users = extractUsers(response.data).map((user) => normalizeUser(user, fallbackRole, endpoint));
        return users.filter(Boolean);
      } catch (error) {
        // Si falla un endpoint específico, solo retornar vacío para ese
        console.warn(`Failed to fetch ${endpoint}:`, error.message);
        return [];
      }
    });

    const results = await Promise.all(requests);
    return results
      .flat()
      .sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
  },

  /**
   * Retrieve a single user by ID.
   */
  async getById(userId) {
    const response = await api.get(`${USERS_ENDPOINT}/${userId}`);
    return response.data;
  },

  /**
   * Create a new user based on the selected role.
   */
  async create({
    role,
    roleId,
    name,
    email,
    password,
    passwordConfirmation,
    status,
    countryCode,
    phone,
    branchId,
    username,
    deviceToken,
    webToken,
  }) {
    const config = resolveRoleConfig(role);
    if (!config?.endpoint) {
      throw new Error('Rol no soportado para creación');
    }

    const payload = {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
      status: typeof status === 'boolean' ? (status ? 5 : 10) : status,
      country_code: countryCode ?? '+502',
    };

    if (phone) payload.phone = phone;
    if (branchId) payload.branch_id = branchId;
    if (username) payload.username = username;
    if (deviceToken) payload.device_token = deviceToken;
    if (webToken) payload.web_token = webToken;

    if (config.requiresRoleId) {
      if (!roleId) {
        throw new Error('role_id es requerido para crear empleados');
      }
      payload.role_id = roleId;
    }

    const response = await api.post(config.endpoint, payload);
    return response.data;
  },

  /**
   * Update an existing user by ID.
   */
  async update(userId, payload) {
    const response = await api.put(`${USERS_ENDPOINT}/${userId}`, payload);
    return response.data;
  },

  /**
   * Update a user leveraging the role-specific admin endpoint.
   */
  async updateByRole(role, userId, payload) {
    const config = resolveRoleConfig(role);
    if (!config?.endpoint) {
      throw new Error('Rol no soportado para edición');
    }
    const response = await api.patch(`${config.endpoint}/${userId}`, payload);
    return response.data;
  },

  /**
   * Update only the password for a user leveraging the role-specific endpoint.
   */
  async changePasswordByRole(role, userId, { password, passwordConfirmation }) {
    const config = resolveRoleConfig(role);
    if (!config?.changePasswordEndpoint) {
      throw new Error('Rol no soporta cambio de contraseña');
    }
    const response = await api.post(`${config.changePasswordEndpoint}/${userId}`, {
      password,
      password_confirmation: passwordConfirmation,
    });
    return response.data;
  },

  /**
   * Update the profile image for a user leveraging the role-specific endpoint.
   */
  async changeImageByRole(role, userId, file) {
    const config = resolveRoleConfig(role);
    if (!config?.changeImageEndpoint) {
      throw new Error('Rol no soporta actualización de imagen');
    }
    if (!file?.uri) {
      throw new Error('Archivo de imagen inválido');
    }
    const csrfToken = await ensureCsrfToken();

    const formData = new FormData();
    formData.append('image', {
      uri: file.uri,
      type: file.type ?? 'image/jpeg',
      name: file.name ?? `profile-${userId}.jpg`,
    });

    const headers = {
      'Content-Type': 'multipart/form-data',
    };
    if (csrfToken) {
      headers['X-CSRF-TOKEN'] = csrfToken;
    }

    const response = await api.post(`${config.changeImageEndpoint}/${userId}`, formData, {
      headers,
      withCredentials: true,
    });
    return response.data;
  },

  /**
   * Delete a user by ID through the admin endpoint.
   */
  async remove(endpoint, userId) {
    if (!endpoint) {
      throw new Error('No hay endpoint configurado para eliminar este usuario.');
    }
    const response = await api.delete(`${endpoint}/${userId}`);
    return response.data;
  },

  /**
   * Delete the currently authenticated user account.
   * The backend uses the Sanctum token to determine which user to remove.
   */
  async deleteAccount() {
    const response = await api.post('/auth/delete-account', {});
    return response.data;
  },
};
