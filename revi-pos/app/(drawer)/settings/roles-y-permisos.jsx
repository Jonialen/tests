import { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Modal,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DataTable } from '@/components/data-table';
import { SideModal } from '@/components/side-modal';
import { Toast } from '@/components/toast';
import {
  getRoles,
  createRole,
  updateRole,
  deleteRole,
  getRolePermissions,
  updateRolePermissions,
} from '@/services/role-service';

export default function RolesYPermisosScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [permissionsModalVisible, setPermissionsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedRole, setSelectedRole] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  
  // Permissions state
  const [permissions, setPermissions] = useState([]);
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [savingPermissions, setSavingPermissions] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  
  // Delete confirmation modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ visible: false, message: '', type: 'success' });
  };

  const loadRoles = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getRoles();
      setRoles(response.data || []);
    } catch (error) {
      console.error('Error loading roles:', error);
      showToast('No se pudieron cargar los roles', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCreate = () => {
    setModalMode('create');
    setFormData({
      name: '',
    });
    setFormErrors({});
    setModalVisible(true);
  };

  const handleEdit = (role) => {
    setModalMode('edit');
    setSelectedRole(role);
    setFormData({
      name: role.name || '',
    });
    setFormErrors({});
    setModalVisible(true);
  };

  const handleDelete = (role) => {
    setRoleToDelete(role);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!roleToDelete) return;
    
    try {
      await deleteRole(roleToDelete.id);
      showToast('Rol eliminado correctamente', 'success');
      setDeleteModalVisible(false);
      setRoleToDelete(null);
      loadRoles();
    } catch (error) {
      console.error('Error deleting role:', error);
      const message = error.response?.data?.message || 'No se pudo eliminar el rol';
      showToast(message, 'error');
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'El nombre es requerido';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (modalMode === 'create') {
        await createRole(formData);
        showToast('Rol creado correctamente', 'success');
      } else {
        await updateRole(selectedRole.id, formData);
        showToast('Rol actualizado correctamente', 'success');
      }
      setModalVisible(false);
      loadRoles();
    } catch (error) {
      console.error('Error saving role:', error);
      const message = error.response?.data?.message || 'No se pudo guardar el rol';
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const updateFormField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleManagePermissions = async (role) => {
    setSelectedRole(role);
    setLoadingPermissions(true);
    setPermissionsModalVisible(true);

    try {
      const response = await getRolePermissions(role.id);
      const permissionsData = response.data || [];
      
      setPermissions(permissionsData);
      
      // Extraer los IDs de permisos que tienen access: true
      const activePermissionIds = [];
      permissionsData.forEach(permission => {
        if (permission.access) {
          activePermissionIds.push(permission.id);
        }
        if (permission.children) {
          permission.children.forEach(child => {
            if (child.access) {
              activePermissionIds.push(child.id);
            }
          });
        }
      });
      
      setSelectedPermissions(activePermissionIds);
    } catch (error) {
      console.error('Error loading permissions:', error);
      showToast('No se pudieron cargar los permisos', 'error');
      setPermissionsModalVisible(false);
    } finally {
      setLoadingPermissions(false);
    }
  };

  const togglePermission = (permissionId, permission = null) => {
    setSelectedPermissions(prev => {
      const isCurrentlySelected = prev.includes(permissionId);
      let newPermissions = [...prev];

      if (isCurrentlySelected) {
        // Deseleccionar el permiso
        newPermissions = newPermissions.filter(id => id !== permissionId);
        
        // Si tiene hijos, deseleccionar todos los hijos también
        if (permission?.children && permission.children.length > 0) {
          const childIds = permission.children.map(child => child.id);
          newPermissions = newPermissions.filter(id => !childIds.includes(id));
        }
      } else {
        // Seleccionar el permiso
        newPermissions.push(permissionId);
        
        // Si tiene hijos, seleccionar todos los hijos también
        if (permission?.children && permission.children.length > 0) {
          const childIds = permission.children.map(child => child.id);
          childIds.forEach(childId => {
            if (!newPermissions.includes(childId)) {
              newPermissions.push(childId);
            }
          });
        }
      }

      return newPermissions;
    });
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;

    setSavingPermissions(true);
    try {
      await updateRolePermissions(selectedRole.id, {
        permissions: selectedPermissions,
      });
      showToast('Permisos actualizados correctamente', 'success');
      setPermissionsModalVisible(false);
    } catch (error) {
      console.error('Error saving permissions:', error);
      showToast('No se pudieron guardar los permisos', 'error');
    } finally {
      setSavingPermissions(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'ROL',
      flex: 2,
      render: (item) => (
        <View>
          <Text style={[styles.roleName, { color: theme.text }]}>{item.name}</Text>
          <Text style={[styles.memberCount, { color: theme.icon }]}>
            ({item.users_count || 0}) Miembros
          </Text>
        </View>
      ),
    },
    {
      key: 'actions',
      label: 'ACCIONES',
      flex: 1,
      render: (item) => (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: Colors.palette.primary + '15' }]}
            onPress={(e) => {
              e.stopPropagation();
              handleManagePermissions(item);
            }}
            activeOpacity={0.7}
          >
            <Feather name="shield" size={16} color={Colors.palette.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#E8F5E9' }]}
            onPress={(e) => {
              e.stopPropagation();
              handleEdit(item);
            }}
            activeOpacity={0.7}
          >
            <Feather name="edit-2" size={16} color={Colors.palette.success} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: item.id <= 4 ? '#F5F5F5' : '#FFEBEE' },
            ]}
            onPress={(e) => {
              e.stopPropagation();
              if (item.id > 4) {
                handleDelete(item);
              }
            }}
            activeOpacity={item.id <= 4 ? 1 : 0.7}
            disabled={item.id <= 4}
          >
            <Feather
              name="trash-2"
              size={16}
              color={item.id <= 4 ? '#BDBDBD' : Colors.palette.error}
            />
          </TouchableOpacity>
        </View>
      ),
    },
  ];

  const renderPermissionItem = (permission) => {
    const isParentChecked = selectedPermissions.includes(permission.id);
    const hasChildren = permission.children && permission.children.length > 0;

    return (
      <View key={permission.id} style={styles.permissionItem}>
        <TouchableOpacity
          style={styles.permissionRow}
          onPress={() => togglePermission(permission.id, permission)}
          activeOpacity={0.7}
        >
          <View style={styles.permissionInfo}>
            <View
              style={[
                styles.checkbox,
                { borderColor: theme.icon + '60' },
                isParentChecked && { backgroundColor: Colors.palette.primary, borderColor: Colors.palette.primary },
              ]}
            >
              {isParentChecked && <Feather name="check" size={14} color="#fff" />}
            </View>
            <View style={styles.permissionTextContainer}>
              <Text style={[styles.permissionTitle, { color: theme.text }]}>
                {permission.title}
              </Text>
              <Text style={[styles.permissionName, { color: theme.icon }]}>
                {permission.name}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {hasChildren && (
          <View style={styles.childrenContainer}>
            {permission.children.map((child) => {
              const isChildChecked = selectedPermissions.includes(child.id);
              return (
                <TouchableOpacity
                  key={child.id}
                  style={styles.childPermissionRow}
                  onPress={() => togglePermission(child.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.permissionInfo}>
                    <View
                      style={[
                        styles.checkbox,
                        styles.childCheckbox,
                        { borderColor: theme.icon + '60' },
                        isChildChecked && { backgroundColor: Colors.palette.secondary, borderColor: Colors.palette.secondary },
                      ]}
                    >
                      {isChildChecked && <Feather name="check" size={12} color="#fff" />}
                    </View>
                    <View style={styles.permissionTextContainer}>
                      <Text style={[styles.childPermissionTitle, { color: theme.text }]}>
                        {child.title}
                      </Text>
                      <Text style={[styles.childPermissionName, { color: theme.icon }]}>
                        {child.name}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Roles y Permisos</Text>
          </View>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: Colors.palette.primary }]}
            onPress={handleCreate}
            activeOpacity={0.85}
          >
            <Feather name="plus-circle" size={18} color="#fff" />
            <Text style={styles.addButtonText}>Agregar Rol</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.tint} />
          </View>
        ) : (
          <DataTable columns={columns} data={roles} theme={theme} />
        )}
      </ScrollView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={hideToast}
      />

      {/* Modal de Crear/Editar */}
      <SideModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={modalMode === 'create' ? 'Agregar Rol' : 'Editar Rol'}
        theme={theme}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              Nombre del Rol <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                { 
                  borderColor: formErrors.name ? Colors.palette.error : theme.icon + '40',
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={formData.name}
              onChangeText={(value) => updateFormField('name', value)}
              placeholder="Ej: Cajero, Gerente, etc."
              placeholderTextColor={theme.icon + '80'}
            />
            {formErrors.name && (
              <Text style={styles.errorText}>{formErrors.name}</Text>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: Colors.palette.secondary },
              submitting && { opacity: 0.6 },
            ]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.8}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {modalMode === 'create' ? 'Crear Rol' : 'Guardar Cambios'}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SideModal>

      {/* Modal de Permisos */}
      <SideModal
        visible={permissionsModalVisible}
        onClose={() => setPermissionsModalVisible(false)}
        title={`Permisos - ${selectedRole?.name || ''}`}
        theme={theme}
        width="80%"
      >
        {loadingPermissions ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.tint} />
          </View>
        ) : (
          <>
            <ScrollView showsVerticalScrollIndicator={false} style={styles.permissionsScrollView}>
              <View style={styles.permissionsContainer}>
                <Text style={[styles.permissionsHeader, { color: theme.text }]}>
                  Selecciona los permisos que tendrá este rol
                </Text>
                {permissions.map((permission) => renderPermissionItem(permission))}
              </View>
            </ScrollView>

            <TouchableOpacity
              style={[
                styles.submitButton,
                { backgroundColor: Colors.palette.secondary },
                savingPermissions && { opacity: 0.6 },
              ]}
              onPress={handleSavePermissions}
              disabled={savingPermissions}
              activeOpacity={0.8}
            >
              {savingPermissions ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Feather name="save" size={18} color="#fff" />
                  <Text style={styles.submitButtonText}>Guardar Permisos</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        )}
      </SideModal>

      {/* Modal de Confirmación de Eliminación */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.deleteModal, { backgroundColor: theme.background }]}>
            <View style={styles.deleteModalHeader}>
              <View style={styles.deleteIconContainer}>
                <Feather name="alert-circle" size={24} color={Colors.palette.error} />
              </View>
              <Text style={[styles.deleteModalTitle, { color: theme.text }]}>
                ¿Eliminar rol?
              </Text>
              <Text style={[styles.deleteModalMessage, { color: theme.icon }]}>
                {`¿Estás seguro de que deseas eliminar el rol "${roleToDelete?.name}"? Esta acción no se puede deshacer.`}
              </Text>
            </View>
            <View style={styles.deleteModalActions}>
              <TouchableOpacity
                style={[styles.deleteModalButton, { backgroundColor: theme.icon + '20' }]}
                onPress={() => setDeleteModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={[styles.deleteModalButtonText, { color: theme.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteModalButton, { backgroundColor: Colors.palette.error }]}
                onPress={confirmDelete}
                activeOpacity={0.7}
              >
                <Text style={[styles.deleteModalButtonText, { color: '#fff' }]}>
                  Eliminar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 14,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  roleName: {
    fontSize: 15,
    fontWeight: '600',
  },
  memberCount: {
    fontSize: 13,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 6,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  required: {
    color: Colors.palette.error,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  errorText: {
    color: Colors.palette.error,
    fontSize: 12,
    marginTop: 4,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 8,
    gap: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  permissionsScrollView: {
    flex: 1,
    marginBottom: 16,
  },
  permissionsContainer: {
    gap: 12,
  },
  permissionsHeader: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },
  permissionItem: {
    marginBottom: 8,
  },
  permissionRow: {
    paddingVertical: 12,
  },
  permissionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  childCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
  },
  permissionTextContainer: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  permissionName: {
    fontSize: 12,
    marginTop: 2,
  },
  childrenContainer: {
    marginLeft: 34,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: Colors.palette.primary + '20',
  },
  childPermissionRow: {
    paddingVertical: 10,
  },
  childPermissionTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  childPermissionName: {
    fontSize: 11,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  deleteModal: {
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  deleteModalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  deleteIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.palette.error + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  deleteModalMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  deleteModalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  deleteModalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteModalButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
