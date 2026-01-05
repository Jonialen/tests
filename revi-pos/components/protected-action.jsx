import React from 'react';
import { View } from 'react-native';
import { usePermissions } from '@/hooks/use-permissions';

/**
 * Componente que protege acciones basándose en permisos
 * 
 * @param {object} props
 * @param {string|string[]} props.permission - Permiso(s) requerido(s)
 * @param {boolean} props.requireAll - Si es true, requiere todos los permisos. Si es false, requiere al menos uno
 * @param {React.ReactNode} props.children - Contenido a mostrar si tiene permiso
 * @param {React.ReactNode} props.fallback - Contenido a mostrar si no tiene permiso
 * @param {boolean} props.hide - Si es true, oculta completamente el elemento. Si es false, lo deshabilita
 * 
 * Ejemplos de uso:
 * 
 * 1. Ocultar botón si no tiene permiso:
 * ```jsx
 * <ProtectedAction permission="users_create">
 *   <TouchableOpacity onPress={handleCreate}>
 *     <Text>Crear Usuario</Text>
 *   </TouchableOpacity>
 * </ProtectedAction>
 * ```
 * 
 * 2. Deshabilitar botón si no tiene permiso:
 * ```jsx
 * <ProtectedAction permission="users_edit" hide={false}>
 *   {(hasPermission) => (
 *     <TouchableOpacity disabled={!hasPermission}>
 *       <Text>Editar</Text>
 *     </TouchableOpacity>
 *   )}
 * </ProtectedAction>
 * ```
 * 
 * 3. Múltiples permisos (requiere al menos uno):
 * ```jsx
 * <ProtectedAction permission={['users_edit', 'users_delete']}>
 *   <View>Acciones de usuario</View>
 * </ProtectedAction>
 * ```
 * 
 * 4. Múltiples permisos (requiere todos):
 * ```jsx
 * <ProtectedAction permission={['admin', 'super_user']} requireAll>
 *   <View>Panel de Admin</View>
 * </ProtectedAction>
 * ```
 */
export function ProtectedAction({
  permission,
  requireAll = false,
  children,
  fallback = null,
  hide = true,
}) {
  const { can, canAny, canAll } = usePermissions();

  // Determinar si tiene permiso
  let hasPermission = false;

  if (Array.isArray(permission)) {
    hasPermission = requireAll ? canAll(permission) : canAny(permission);
  } else if (typeof permission === 'string') {
    hasPermission = can(permission);
  }

  // Si no tiene permiso y debe ocultarse, no renderizar nada
  if (!hasPermission && hide) {
    return fallback;
  }

  // Si children es una función, llamarla pasando el estado de permiso
  if (typeof children === 'function') {
    return children(hasPermission);
  }

  // Si no tiene permiso y no debe ocultarse, mostrar fallback
  if (!hasPermission && !hide) {
    return fallback || children;
  }

  // Tiene permiso, mostrar children
  return children;
}

/**
 * HOC para proteger componentes completos basándose en permisos
 * 
 * Ejemplo de uso:
 * ```jsx
 * const ProtectedUserManagement = withPermission(
 *   UserManagementScreen,
 *   'users',
 *   <Text>No tienes acceso a esta sección</Text>
 * );
 * ```
 */
export function withPermission(Component, permission, fallback = null) {
  return function ProtectedComponent(props) {
    const { can } = usePermissions();
    const hasPermission = can(permission);

    if (!hasPermission) {
      return fallback || <View />;
    }

    return <Component {...props} />;
  };
}
