import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from "react-native-safe-area-context";

import { Feather } from '@expo/vector-icons';
import { DataTable } from '@/components/data-table';
import { SideModal } from '@/components/side-modal';
import { usePermissions } from '@/hooks/use-permissions';
import { Colors } from '@/constants/theme';
import { SAMPLE_USERS } from '@/constants/sample-users';
import { userService } from '@/services/user-service';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/contexts/auth-context';

const FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'admin', label: 'Admin', match: ['Administrador'] },
  {
    key: 'employees',
    label: 'Empleados',
    match: ['Empleado'],
    matchDisplay: ['OSS', 'Operations Support Specialist', 'Staff', 'Stuff'],
  },
  { key: 'chef', label: 'Chef', match: ['Chef'] },
  { key: 'clients', label: 'Clientes', match: ['Cliente'] },
];

const ROLE_OPTIONS = [
  { key: 'Administrador', label: 'Administrador' },
  { key: 'Empleado', label: 'Empleado' },
  { key: 'Chef', label: 'Chef' },
  { key: 'Cliente', label: 'Cliente' },
];

const STATUS_OPTIONS = [
  { key: 'active', label: 'Activo', value: true },
  { key: 'inactive', label: 'Inactivo', value: false },
];

const EMPLOYEE_TYPES = [
  { key: 'POS Operator', label: 'POS Operator', roleId: 'pos-operator' },
  { key: 'Branch Manager', label: 'Branch Manager', roleId: 'branch-manager' },
  { key: 'OSS', label: 'OSS', roleId: 'oss' },
  { key: 'Stuff', label: 'Stuff', roleId: 'stuff' },
];

const BRANCH_OPTIONS = [
  { key: 'actual', label: 'Sucursal Actual' },
  { key: 'all', label: 'Todas las sucursales' },
];

const createDefaultUser = () => ({
  name: '',
  email: '',
  phone: '',
  role: ROLE_OPTIONS[0].key,
  active: true,
  password: '',
  confirmPassword: '',
  branch: 'actual',
  employeeType: EMPLOYEE_TYPES[0].key,
});

export default function UsersScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const { branchId, user: currentUser } = useAuth();
  const { can } = usePermissions();
  const errorColor = theme?.error ?? Colors.palette.error;
  const successColor = theme?.success ?? Colors.palette.success;
  const [activeFilter, setActiveFilter] = useState(FILTERS[0].key);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [users, setUsers] = useState(SAMPLE_USERS);
  const [editingUserId, setEditingUserId] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newUser, setNewUser] = useState(createDefaultUser);
  const [isFetchingUsers, setIsFetchingUsers] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [formError, setFormError] = useState(null);
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  // Verificar permisos específicos por tipo de usuario
  const permissions = useMemo(() => ({
    administrators: {
      show: can('administrators_show') || can('administrators'),
      create: can('administrators_create'),
      edit: can('administrators_edit'),
      delete: can('administrators_delete'),
    },
    customers: {
      show: can('customers_show') || can('customers'),
      create: can('customers_create'),
      edit: can('customers_edit'),
      delete: can('customers_delete'),
    },
    employees: {
      show: can('employees_show') || can('employees'),
      create: can('employees_create'),
      edit: can('employees_edit'),
      delete: can('employees_delete'),
    },
    chefs: {
      show: can('chefs_show') || can('chefs'),
      create: can('chefs_create'),
      edit: can('chefs_edit'),
      delete: can('chefs_delete'),
    },
  }), [can]);

  // Mapeo de roles a permisos
  const getRolePermissions = useCallback((role) => {
    const roleMap = {
      'Administrador': permissions.administrators,
      'Cliente': permissions.customers,
      'Empleado': permissions.employees,
      'Chef': permissions.chefs,
    };
    return roleMap[role] || { show: false, create: false, edit: false, delete: false };
  }, [permissions]);

  // Filtrar roles disponibles según permisos de crear
  const availableRoles = useMemo(() => {
    return ROLE_OPTIONS.filter(role => {
      const perms = getRolePermissions(role.key);
      return perms.create;
    });
  }, [getRolePermissions]);

  // Filtrar tabs según permisos de show
  const availableFilters = useMemo(() => {
    const filters = [{ key: 'all', label: 'Todos' }];
    
    if (permissions.administrators.show) {
      filters.push({ key: 'admin', label: 'Admin', match: ['Administrador'] });
    }
    if (permissions.employees.show) {
      filters.push({
        key: 'employees',
        label: 'Empleados',
        match: ['Empleado'],
        matchDisplay: ['OSS', 'Operations Support Specialist', 'Staff', 'Stuff'],
      });
    }
    if (permissions.chefs.show) {
      filters.push({ key: 'chef', label: 'Chef', match: ['Chef'] });
    }
    if (permissions.customers.show) {
      filters.push({ key: 'clients', label: 'Clientes', match: ['Cliente'] });
    }
    
    return filters;
  }, [permissions]);

  const filteredUsers = useMemo(() => {
    // Filtrar primero por permisos de visualización
    let visibleUsers = users.filter(user => {
      const perms = getRolePermissions(user.role);
      return perms.show;
    });

    if (activeFilter === 'all') {
      return visibleUsers;
    }

    const selectedFilter = availableFilters.find((filter) => filter.key === activeFilter);
    if (!selectedFilter) {
      return visibleUsers;
    }

    const displayValue = (user) => (user.displayRole ?? user.role ?? '').toLowerCase();

    return visibleUsers.filter((user) => {
      const matchesRole = selectedFilter.match?.includes(user.role);
      const matchesDisplay =
        selectedFilter.matchDisplay?.some((candidate) => displayValue(user) === candidate.toLowerCase()) ?? false;
      return matchesRole || matchesDisplay;
    });
  }, [activeFilter, users, availableFilters, getRolePermissions]);

  const handleOpenPanel = () => {
    setEditingUserId(null);
    setNewUser(createDefaultUser());
    setShowPassword(false);
    setShowConfirmPassword(false);
    setIsPanelOpen(true);
    setFormError(null);
    setIsSavingUser(false);
  };
  const handleClosePanel = () => {
    setIsPanelOpen(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setEditingUserId(null);
    setNewUser(createDefaultUser());
    setFormError(null);
    setIsSavingUser(false);
  };

  const handleInputChange = (key, value) => {
    setNewUser((prev) => ({ ...prev, [key]: value }));
  };

  const handleEditUser = (user) => {
    setEditingUserId(user.id);
    const normalizedDisplay = user.displayRole ?? user.role;
    const matchedType =
      EMPLOYEE_TYPES.find((type) => type.key.toLowerCase() === normalizedDisplay?.toLowerCase())?.key ??
      EMPLOYEE_TYPES[0].key;
    setNewUser({
      name: user.name ?? '',
      email: user.email ?? '',
      phone: user.phone ?? '',
      role: user.role ?? ROLE_OPTIONS[0].key,
      active: typeof user.active === 'boolean' ? user.active : true,
      password: '',
      confirmPassword: '',
      branch: user.branch ?? 'actual',
      employeeType: matchedType,
    });
    setShowPassword(false);
    setShowConfirmPassword(false);
    setIsPanelOpen(true);
    setFormError(null);
  };

  const handleDeleteUser = async (targetUser) => {
    const userId = targetUser?.id;
    if (!userId || deletingUserId) {
      return;
    }
    setDeleteError(null);
    setDeletingUserId(userId);
    const deleteEndpoint = targetUser?.deleteEndpoint ?? userService.resolveDeleteEndpoint(targetUser?.role);
    const normalizeId = (value) => (value ?? '').toString();
    const currentUserId = currentUser?.id ?? currentUser?.user_id;
    const isDeletingSelf = currentUserId && normalizeId(currentUserId) === normalizeId(userId);
    try {
      if (isDeletingSelf) {
        await userService.deleteAccount();
      } else if (deleteEndpoint) {
        await userService.remove(deleteEndpoint, userId);
      } else {
        throw new Error('No se pudo determinar el tipo de usuario a eliminar.');
      }
      setUsers((prev) => prev.filter((user) => user.id !== userId));
    } catch (error) {
      const serverMessage =
        error?.response?.data?.message ??
        error?.response?.data?.errors?.message?.[0] ??
        'No se pudo eliminar el usuario. Intenta nuevamente.';
      setDeleteError(serverMessage);
      if (__DEV__) {
        console.error('Error deleting user', error);
      }
    } finally {
      setDeletingUserId(null);
    }
  };

  const handleSaveUser = async () => {
    // In a real app this would persist the user
    const employeeType = EMPLOYEE_TYPES.find((type) => type.key === newUser.employeeType);
    if (!editingUserId) {
      const selectedRole = ROLE_OPTIONS.find((option) => option.key === newUser.role);
      if (!selectedRole) {
        setFormError('Selecciona un rol válido.');
        return;
      }
      if (!newUser.name.trim() || !newUser.email.trim()) {
        setFormError('Nombre y correo son obligatorios.');
        return;
      }
      if (!newUser.password || newUser.password !== newUser.confirmPassword) {
        setFormError('Las contraseñas deben coincidir.');
        return;
      }
      if (selectedRole.key === 'Empleado' && !employeeType) {
        setFormError('Selecciona un tipo de empleado.');
        return;
      }

      setIsSavingUser(true);
      setFormError(null);
      try {
        await userService.create({
          role: selectedRole.key,
          roleId:
            selectedRole.roleId ??
            (selectedRole.key === 'Empleado' ? employeeType?.roleId ?? employeeType?.key : undefined),
          name: newUser.name.trim(),
          email: newUser.email.trim(),
          password: newUser.password,
          passwordConfirmation: newUser.confirmPassword,
          status: newUser.active,
          countryCode: '+502',
          phone: newUser.phone,
          branchId,
        });
        await fetchUsersFromApi();
        handleClosePanel();
      } catch (error) {
        setFormError('No se pudo crear el usuario. Intenta nuevamente.');
        if (__DEV__) {
          console.error('Error creating user', error);
        }
      } finally {
        setIsSavingUser(false);
      }
      return;
    }

    if (!newUser.name.trim() || !newUser.email.trim()) {
      setFormError('Nombre y correo son obligatorios.');
      return;
    }
    if (newUser.role === 'Empleado' && !employeeType) {
      setFormError('Selecciona un tipo de empleado.');
      return;
    }
    const wantsPasswordChange = Boolean(newUser.password?.trim() || newUser.confirmPassword?.trim());
    if (wantsPasswordChange) {
      if (!newUser.password || !newUser.confirmPassword) {
        setFormError('Completa y confirma la nueva contraseña.');
        return;
      }
      if (newUser.password.length < 6) {
        setFormError('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
      if (newUser.password !== newUser.confirmPassword) {
        setFormError('Las contraseñas deben coincidir.');
        return;
      }
    }

    setIsSavingUser(true);
    setFormError(null);
    try {
      const updatePayload = {
        name: newUser.name.trim(),
        email: newUser.email.trim(),
        status: typeof newUser.active === 'boolean' ? (newUser.active ? 5 : 10) : newUser.active,
        country_code: '+502',
      };
      if (branchId) {
        updatePayload.branch_id = branchId;
      }
      if (newUser.phone?.trim()) {
        updatePayload.phone = newUser.phone.trim();
      }
      if (newUser.role === 'Empleado') {
        updatePayload.role_id = employeeType?.roleId ?? employeeType?.key;
      }

      await userService.updateByRole(newUser.role, editingUserId, updatePayload);

      if (wantsPasswordChange) {
        await userService.changePasswordByRole(newUser.role, editingUserId, {
          password: newUser.password,
          passwordConfirmation: newUser.confirmPassword,
        });
      }

      await fetchUsersFromApi();
      handleClosePanel();
    } catch (error) {
      const serverMessage =
        error?.response?.data?.message ??
        error?.response?.data?.errors?.message?.[0] ??
        'No se pudo actualizar el usuario. Intenta nuevamente.';
      setFormError(serverMessage);
      if (__DEV__) {
        console.error('Error updating user', error);
      }
    } finally {
      setIsSavingUser(false);
    }
  };

  const handleRowPress = (user) => {
    const imageUrl = user.image ?? user.raw?.image ?? null;
    router.push({
      pathname: '/(drawer)/users/[id]',
      params: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.displayRole ?? user.role,
        displayRole: user.displayRole ?? user.role,
        active: user.active ? 'true' : 'false',
        ...(imageUrl ? { image: imageUrl } : {}),
      },
    });
  };

  const fetchUsersFromApi = useCallback(async () => {
    // Si no tiene ningún permiso de visualización, no hacer la petición
    const hasAnyShowPermission = 
      permissions.administrators.show || 
      permissions.customers.show || 
      permissions.employees.show || 
      permissions.chefs.show;
    
    if (!hasAnyShowPermission) {
      setUsers([]);
      setIsFetchingUsers(false);
      return;
    }

    setIsFetchingUsers(true);
    setFetchError(null);
    setDeleteError(null);
    try {
      const payload = await userService.listAllCategoriesWithPermissions(branchId, permissions);
      const normalizedUsers = Array.isArray(payload) ? payload : [];
      setUsers(normalizedUsers.length ? normalizedUsers : SAMPLE_USERS);
    } catch (error) {
      // Si es 403, el usuario no tiene permisos suficientes
      if (error?.response?.status === 403) {
        setFetchError('No tienes permisos para ver usuarios.');
        setUsers([]);
      } else {
        setFetchError('No se pudieron cargar los usuarios.');
      }
      if (__DEV__) {
        console.error('Error fetching users', error);
      }
    } finally {
      setIsFetchingUsers(false);
    }
  }, [branchId, permissions]);

  useEffect(() => {
    fetchUsersFromApi();
  }, [fetchUsersFromApi]);

  const getRolePillAppearance = (roleValue = '', displayValue = '') => {
    const normalized = roleValue.toLowerCase();
    const normalizedDisplay = displayValue.toLowerCase();
    if (normalized === 'administrador' || normalized === 'admin') {
      return { backgroundColor: '#F3E8FF', textColor: '#6B21A8' };
    }
    if (
      normalized === 'empleado' ||
      ['oss', 'operations support specialist', 'staff', 'stuff'].includes(normalizedDisplay)
    ) {
      return { backgroundColor: '#E0F2FE', textColor: '#0369A1' };
    }
    if (normalized === 'chef') {
      return { backgroundColor: '#FEF3C7', textColor: '#B45309' };
    }
    if (normalized === 'cliente') {
      return { backgroundColor: '#DCFCE7', textColor: '#15803D' };
    }
    return { backgroundColor: `${theme.icon}1A`, textColor: theme.text };
  };

  const tableColumns = [
    { key: 'name', label: 'Nombre', flex: 1.4 },
    {
      key: 'role',
      label: 'Rol',
      flex: 1,
      render: (item) => (
        (() => {
          const label = item.displayRole ?? item.role ?? '—';
          const { backgroundColor, textColor } = getRolePillAppearance(item.role ?? label, label);
          return (
            <View style={[styles.rolePill, { backgroundColor }]}>
              <Text style={[styles.rolePillText, { color: textColor }]} numberOfLines={1}>
                {label}
              </Text>
            </View>
          );
        })()
      ),
    },
    { key: 'email', label: 'Correo', flex: 1.5 },
    { key: 'phone', label: 'Número', flex: 1.2 },
    {
      key: 'status',
     label: 'Estado',
      flex: 0.9,
      render: (item) => (
        <View
          style={[
            styles.statusPill,
            { backgroundColor: `${(item.active ? successColor : errorColor)}20` },
          ]}
        >
          <View style={[styles.statusDot, { backgroundColor: item.active ? successColor : errorColor }]} />
          <Text style={[styles.statusPillText, { color: item.active ? successColor : errorColor }]}>
            {item.active ? 'Activo' : 'Inactivo'}
          </Text>
        </View>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      flex: 1,
      render: (item) => {
        const isDeleting = deletingUserId === item.id;
        const userRolePerms = getRolePermissions(item.role);
        
        return (
          <View style={styles.actionButtons}>
            {userRolePerms.edit && (
              <TouchableOpacity
                style={[styles.iconButton, { borderColor: theme.icon }]}
                onPress={() => handleEditUser(item)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`Editar ${item.name}`}
              >
                <Feather name="edit-3" size={18} color={theme.text} />
              </TouchableOpacity>
            )}
            {userRolePerms.delete && (
              <TouchableOpacity
                style={[
                  styles.iconButton,
                  styles.iconButtonDelete,
                  { borderColor: errorColor, backgroundColor: `${errorColor}12`, opacity: isDeleting ? 0.5 : 1 },
                ]}
                onPress={() => handleDeleteUser(item)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`Eliminar ${item.name}`}
                disabled={isDeleting}
              >
                {isDeleting ? <ActivityIndicator size="small" color={errorColor} /> : <Feather name="trash-2" size={18} color={errorColor} />}
              </TouchableOpacity>
            )}
          </View>
        );
      },
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}> 
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Usuarios</Text>
          <Text style={[styles.subtitle, { color: theme.icon }]}>Gestiona los accesos de tu equipo</Text>
        </View>
        {availableRoles.length > 0 && (
          <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.tint }]} onPress={handleOpenPanel}>
            <Text style={[styles.addButtonText, { color: Colors.palette.textWhite }]}>+ Agregar usuario</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.tabsContainer, { borderBottomColor: theme.icon }]}> 
        {availableFilters.map((filter) => {
          const isActive = activeFilter === filter.key;
          return (
            <TouchableOpacity
              key={filter.key}
              onPress={() => setActiveFilter(filter.key)}
              activeOpacity={0.9}
              style={styles.tabButton}
            >
              <Text
                style={[
                  styles.tabLabel,
                  { color: isActive ? theme.tint : theme.text },
                ]}
              >
                {filter.label}
              </Text>
              <View
                style={[
                  styles.tabIndicator,
                  { backgroundColor: isActive ? theme.tint : 'transparent' },
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.tableStatusRow}>
        {fetchError || deleteError ? (
          <Text style={[styles.errorText, { color: errorColor }]}>{fetchError ?? deleteError}</Text>
        ) : (
          <View style={styles.statusSpacer} />
        )}
        <View style={styles.statusActions}>
          {isFetchingUsers && <ActivityIndicator size="small" color={theme.tint} />}
          <TouchableOpacity
            onPress={fetchUsersFromApi}
            style={[styles.refreshButton, { borderColor: theme.icon }]}
            activeOpacity={0.85}
            disabled={isFetchingUsers}
          >
            <Feather name="refresh-ccw" size={16} color={theme.text} />
            <Text style={[styles.refreshText, { color: isFetchingUsers ? theme.icon : theme.text }]}>
              {isFetchingUsers ? 'Cargando…' : 'Actualizar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {isFetchingUsers ? (
        <View style={styles.tableLoader}>
          <ActivityIndicator size="large" color={theme.tint} />
          <Text style={[styles.loaderLabel, { color: theme.icon }]}>Cargando usuarios...</Text>
        </View>
      ) : (
        <DataTable
          columns={tableColumns}
          data={filteredUsers}
          theme={theme}
          emptyMessage="No hay usuarios para este filtro"
          onRowPress={handleRowPress}
          scrollEnabled
          maxHeight={420}
        />
      )}

      <SideModal
        visible={isPanelOpen}
        onClose={handleClosePanel}
        title={editingUserId ? 'Editar usuario' : 'Nuevo usuario'}
        theme={theme}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.select({ ios: 40, default: 25 })}
        >
          <ScrollView
            contentContainerStyle={styles.panelContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
          {formError ? (
            <View style={[styles.formError, { backgroundColor: `${theme.error ?? Colors.palette.error}15`, borderColor: theme.error ?? Colors.palette.error }]}>
              <Text style={[styles.formErrorText, { color: theme.error ?? Colors.palette.error }]}>{formError}</Text>
            </View>
          ) : null}
          <Text style={[styles.inputLabel, { color: theme.icon }]}>Nombre</Text>
          <TextInput
            style={[styles.input, { borderColor: theme.icon, color: theme.text }]}
            placeholder="Ej. María López"
            placeholderTextColor={`${theme.icon}88`}
            value={newUser.name}
            onChangeText={(value) => handleInputChange('name', value)}
          />
          <Text style={[styles.inputLabel, { color: theme.icon }]}>Correo electrónico</Text>
          <TextInput
            style={[styles.input, { borderColor: theme.icon, color: theme.text }]}
            placeholder="usuario@correo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={`${theme.icon}88`}
            value={newUser.email}
            onChangeText={(value) => handleInputChange('email', value)}
          />
          <Text style={[styles.inputLabel, { color: theme.icon }]}>Teléfono</Text>
          <TextInput
            style={[styles.input, { borderColor: theme.icon, color: theme.text }]}
            placeholder="+502 5555 5555"
            keyboardType="phone-pad"
            placeholderTextColor={`${theme.icon}88`}
            value={newUser.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
          />
          <Text style={[styles.inputLabel, { color: theme.icon }]}>Contraseña</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, styles.inputGrow, { borderColor: theme.icon, color: theme.text }]}
              placeholder="Contraseña"
              secureTextEntry={!showPassword}
              placeholderTextColor={`${theme.icon}88`}
              value={newUser.password}
              onChangeText={(value) => handleInputChange('password', value)}
            />
            <TouchableOpacity
              style={[styles.toggleButton, { borderColor: theme.icon }]}
              onPress={() => setShowPassword((prev) => !prev)}
            >
              <Text style={[styles.toggleButtonText, { color: theme.tint }]}>
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.inputLabel, { color: theme.icon }]}>Confirmar contraseña</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, styles.inputGrow, { borderColor: theme.icon, color: theme.text }]}
              placeholder="Confirmar contraseña"
              secureTextEntry={!showConfirmPassword}
              placeholderTextColor={`${theme.icon}88`}
              value={newUser.confirmPassword}
              onChangeText={(value) => handleInputChange('confirmPassword', value)}
            />
            <TouchableOpacity
              style={[styles.toggleButton, { borderColor: theme.icon }]}
              onPress={() => setShowConfirmPassword((prev) => !prev)}
            >
              <Text style={[styles.toggleButtonText, { color: theme.tint }]}>
                {showConfirmPassword ? 'Ocultar' : 'Mostrar'}
              </Text>
            </TouchableOpacity>
          </View>
          {!editingUserId ? (
            <>
              <Text style={[styles.inputLabel, { color: theme.icon }]}>Rol</Text>
              <View style={styles.rolesGrid}>
                {availableRoles.map((role) => {
                  const isSelected = newUser.role === role.key;
                  return (
                    <TouchableOpacity
                      key={role.key}
                      style={[
                        styles.roleOption,
                        {
                          borderColor: isSelected ? theme.tint : `${theme.icon}55`,
                          backgroundColor: isSelected ? `${theme.tint}12` : 'transparent',
                        },
                      ]}
                      onPress={() => handleInputChange('role', role.key)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.roleIndicator, { borderColor: theme.tint, backgroundColor: isSelected ? theme.tint : 'transparent' }]} />
                      <Text style={[styles.roleLabel, { color: theme.text }]}>{role.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          ) : null}
          {newUser.role === 'Empleado' ? (
            <>
              <Text style={[styles.inputLabel, { color: theme.icon }]}>Tipo de empleado</Text>
              <View style={styles.rolesGrid}>
                {EMPLOYEE_TYPES.map((type) => {
                  const isSelected = newUser.employeeType === type.key;
                  return (
                    <TouchableOpacity
                      key={type.key}
                      style={[
                        styles.roleOption,
                        {
                          borderColor: isSelected ? theme.tint : `${theme.icon}55`,
                          backgroundColor: isSelected ? `${theme.tint}12` : 'transparent',
                        },
                      ]}
                      onPress={() => handleInputChange('employeeType', type.key)}
                      activeOpacity={0.8}
                    >
                      <View
                        style={[
                          styles.roleIndicator,
                          { borderColor: theme.tint, backgroundColor: isSelected ? theme.tint : 'transparent' },
                        ]}
                      />
                      <Text style={[styles.roleLabel, { color: theme.text }]}>{type.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          ) : null}
          <Text style={[styles.inputLabel, { color: theme.icon }]}>Estado</Text>
          <View style={styles.rolesGrid}>
            {STATUS_OPTIONS.map((status) => {
              const isSelected = newUser.active === status.value;
              return (
                <TouchableOpacity
                  key={status.key}
                  style={[
                    styles.roleOption,
                    {
                      borderColor: isSelected ? theme.tint : `${theme.icon}55`,
                      backgroundColor: isSelected ? `${theme.tint}12` : 'transparent',
                    },
                  ]}
                  onPress={() => handleInputChange('active', status.value)}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.roleIndicator,
                      {
                        borderColor: theme.tint,
                        backgroundColor: isSelected ? theme.tint : 'transparent',
                      },
                    ]}
                  />
                  <Text style={[styles.roleLabel, { color: theme.text }]}>{status.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={[styles.inputLabel, { color: theme.icon }]}>Sucursal</Text>
          <View style={styles.rolesGrid}>
            {BRANCH_OPTIONS.map((branchOption) => {
              const isSelected = newUser.branch === branchOption.key;
              return (
                <TouchableOpacity
                  key={branchOption.key}
                  style={[
                    styles.roleOption,
                    {
                      borderColor: isSelected ? theme.tint : `${theme.icon}55`,
                      backgroundColor: isSelected ? `${theme.tint}12` : 'transparent',
                    },
                  ]}
                  onPress={() => handleInputChange('branch', branchOption.key)}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.roleIndicator,
                      {
                        borderColor: theme.tint,
                        backgroundColor: isSelected ? theme.tint : 'transparent',
                      },
                    ]}
                  />
                  <Text style={[styles.roleLabel, { color: theme.text }]}>{branchOption.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.panelActions}>
            <TouchableOpacity
              style={[
                styles.primaryAction,
                { backgroundColor: theme.tint },
                isSavingUser && styles.primaryActionDisabled,
              ]}
              onPress={handleSaveUser}
              disabled={isSavingUser}
            >
              <Text style={[styles.primaryActionText, { color: Colors.palette.textWhite }]}>
                {isSavingUser ? 'Guardando...' : 'Guardar'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.secondaryAction, { borderColor: theme.icon }]} onPress={handleClosePanel}>
              <Text style={[styles.secondaryActionText, { color: theme.icon }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      </SideModal>
      {/* SideModal ya está correctamente renderizado arriba, eliminamos duplicados y cierres incorrectos */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 8,
  },
  addButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addButtonText: {
    fontWeight: '600',
  },
  tableStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statusSpacer: {
    flex: 1,
  },
  statusActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  refreshText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tableLoader: {
    borderWidth: 1,
    borderRadius: 24,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#E0E0E0',
    marginBottom: 16,
  },
  loaderLabel: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
  },
  tabsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 24,
    marginBottom: 24,
    borderBottomWidth: 1,
  },
  tabButton: {
    paddingBottom: 8,
  },
  tabLabel: {
    fontWeight: '600',
  },
  tabIndicator: {
    height: 2,
    marginTop: 6,
    borderRadius: 999,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000055',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  sidePanel: {
    width: '85%',
    maxWidth: 520,
    paddingTop: 32,
    paddingHorizontal: 24,
    paddingBottom: 40,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
  },
  panelContent: {
    gap: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputGrow: {
    flex: 1,
  },
  rolesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  roleIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  roleLabel: {
    fontWeight: '600',
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  rolePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: '100%',
  },
  rolePillText: {
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F5F8',
  },
  iconButtonDelete: {
    backgroundColor: '#FFE5E7',
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  toggleButtonText: {
    fontWeight: '600',
  },
  panelActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  primaryAction: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryActionDisabled: {
    opacity: 0.6,
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryAction: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  secondaryActionText: {
    fontSize: 16,
    fontWeight: '700',
  },
  formError: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  formErrorText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
