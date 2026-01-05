import { useMemo } from 'react';
import { useAuth } from '@/contexts/auth-context';

/**
 * Hook personalizado para verificar permisos de manera más sencilla
 * 
 * Ejemplo de uso:
 * ```jsx
 * const { can, canAny, canAll } = usePermissions();
 * 
 * if (can('users_create')) {
 *   // Mostrar botón crear usuario
 * }
 * 
 * if (canAny(['users_edit', 'users_delete'])) {
 *   // Mostrar acciones de usuario
 * }
 * ```
 */
export function usePermissions() {
  const { hasPermission, permissions } = useAuth();

  const permissionsMap = useMemo(() => {
    const map = {};
    if (!permissions?.length) return map;

    permissions.forEach((perm) => {
      if (perm?.name) {
        map[perm.name.toLowerCase()] = !!perm.access;
      }
      if (perm?.url) {
        map[perm.url.toLowerCase()] = !!perm.access;
      }
    });

    return map;
  }, [permissions]);

  /**
   * Verifica si el usuario tiene un permiso específico
   * @param {string} permission - Nombre o URL del permiso
   * @returns {boolean}
   */
  const can = (permission) => {
    if (!permission) return false;
    return hasPermission(permission);
  };

  /**
   * Verifica si el usuario tiene al menos uno de los permisos especificados
   * @param {string[]} permissionsList - Array de nombres o URLs de permisos
   * @returns {boolean}
   */
  const canAny = (permissionsList) => {
    if (!Array.isArray(permissionsList) || !permissionsList.length) return false;
    return permissionsList.some((perm) => hasPermission(perm));
  };

  /**
   * Verifica si el usuario tiene todos los permisos especificados
   * @param {string[]} permissionsList - Array de nombres o URLs de permisos
   * @returns {boolean}
   */
  const canAll = (permissionsList) => {
    if (!Array.isArray(permissionsList) || !permissionsList.length) return false;
    return permissionsList.every((perm) => hasPermission(perm));
  };

  /**
   * Obtiene todos los permisos activos del usuario
   * @returns {string[]}
   */
  const getActivePermissions = () => {
    return Object.keys(permissionsMap).filter((key) => permissionsMap[key]);
  };

  return {
    can,
    canAny,
    canAll,
    permissions: permissionsMap,
    activePermissions: getActivePermissions(),
    hasPermission,
  };
}
