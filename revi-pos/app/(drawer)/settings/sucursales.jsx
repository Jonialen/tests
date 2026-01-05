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
  getBranches,
  getBranchById,
  createBranch,
  updateBranch,
  deleteBranch,
} from '@/services/branch-settings-service';

export default function SucursalesScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedBranch, setSelectedBranch] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    latitude: '',
    longitude: '',
    city: '',
    state: '',
    zip_code: '',
    address: '',
    status: 5,
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  
  // Delete confirmation modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [branchToDelete, setBranchToDelete] = useState(null);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ visible: false, message: '', type: 'success' });
  };

  const loadBranches = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getBranches();
      setBranches(response.data || []);
    } catch (error) {
      console.error('Error loading branches:', error);
      showToast('No se pudieron cargar las sucursales', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCreate = () => {
    setModalMode('create');
    setFormData({
      name: '',
      email: '',
      phone: '',
      latitude: '',
      longitude: '',
      city: '',
      state: '',
      zip_code: '',
      address: '',
      status: 5,
    });
    setFormErrors({});
    setModalVisible(true);
  };

  const handleEdit = (branch) => {
    setModalMode('edit');
    setSelectedBranch(branch);
    setFormData({
      name: branch.name || '',
      email: branch.email || '',
      phone: branch.phone || '',
      latitude: branch.latitude || '',
      longitude: branch.longitude || '',
      city: branch.city || '',
      state: branch.state || '',
      zip_code: branch.zip_code || '',
      address: branch.address || '',
      status: branch.status ?? 5,
    });
    setFormErrors({});
    setModalVisible(true);
  };

  const handleView = async (branch) => {
    try {
      const response = await getBranchById(branch.id);
      setSelectedBranch(response.data);
      setViewModalVisible(true);
    } catch (error) {
      console.error('Error loading branch details:', error);
      showToast('No se pudieron cargar los detalles de la sucursal', 'error');
    }
  };

  const handleDelete = (branch) => {
    setBranchToDelete(branch);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!branchToDelete) return;
    
    try {
      await deleteBranch(branchToDelete.id);
      showToast('Sucursal eliminada correctamente', 'success');
      setDeleteModalVisible(false);
      setBranchToDelete(null);
      loadBranches();
    } catch (error) {
      console.error('Error deleting branch:', error);
      showToast('No se pudo eliminar la sucursal', 'error');
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'El nombre es requerido';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Email inválido';
    }
    if (!formData.city.trim()) errors.city = 'La ciudad es requerida';
    if (!formData.state.trim()) errors.state = 'El estado es requerido';
    if (!formData.zip_code.trim()) errors.zip_code = 'El código postal es requerido';
    if (!formData.address.trim()) errors.address = 'La dirección es requerida';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (modalMode === 'create') {
        await createBranch(formData);
        showToast('Sucursal creada correctamente', 'success');
      } else {
        await updateBranch(selectedBranch.id, formData);
        showToast('Sucursal actualizada correctamente', 'success');
      }
      setModalVisible(false);
      loadBranches();
    } catch (error) {
      console.error('Error saving branch:', error);
      const message = error.response?.data?.message || 'No se pudo guardar la sucursal';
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

  const columns = [
    {
      key: 'name',
      label: 'NOMBRE',
      flex: 2,
    },
    {
      key: 'status',
      label: 'ESTADO',
      flex: 1,
      render: (item) => (
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: item.status === 5 ? '#d1f4e0' : '#f4d1d1' },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: item.status === 5 ? Colors.palette.success : Colors.palette.error },
            ]}
          >
            {item.status === 5 ? 'Activo' : 'Inactivo'}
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
            style={[styles.iconButton, { backgroundColor: '#E8F5E9' }]}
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
              styles.iconButton,
              { backgroundColor: item.id === 1 ? '#F5F5F5' : '#FFEBEE' },
            ]}
            onPress={(e) => {
              e.stopPropagation();
              if (item.id !== 1) {
                handleDelete(item);
              }
            }}
            activeOpacity={item.id === 1 ? 1 : 0.7}
            disabled={item.id === 1}
          >
            <Feather
              name="trash-2"
              size={16}
              color={item.id === 1 ? '#BDBDBD' : Colors.palette.error}
            />
          </TouchableOpacity>
        </View>
      ),
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Sucursales</Text>
          </View>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: Colors.palette.primary }]}
            onPress={handleCreate}
            activeOpacity={0.85}
          >
            <Feather name="plus-circle" size={18} color="#fff" />
            <Text style={styles.addButtonText}>Agregar Sucursal</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.tint} />
          </View>
        ) : (
          <DataTable columns={columns} data={branches} theme={theme} onRowPress={handleView} />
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
        title={modalMode === 'create' ? 'Agregar Sucursal' : 'Editar Sucursal'}
        theme={theme}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              Nombre <Text style={styles.required}>*</Text>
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
              placeholder="Nombre de la sucursal"
              placeholderTextColor={theme.icon + '80'}
            />
            {formErrors.name && (
              <Text style={styles.errorText}>{formErrors.name}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Email</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: formErrors.email ? Colors.palette.error : theme.icon + '40',
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={formData.email}
              onChangeText={(value) => updateFormField('email', value)}
              placeholder="email@ejemplo.com"
              placeholderTextColor={theme.icon + '80'}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {formErrors.email && (
              <Text style={styles.errorText}>{formErrors.email}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Teléfono</Text>
            <TextInput
              style={[
                styles.input,
                { borderColor: theme.icon + '40', color: theme.text, backgroundColor: theme.background },
              ]}
              value={formData.phone}
              onChangeText={(value) => updateFormField('phone', value)}
              placeholder="+502 1234-5678"
              placeholderTextColor={theme.icon + '80'}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: theme.text }]}>Latitud</Text>
              <TextInput
                style={[
                  styles.input,
                  { borderColor: theme.icon + '40', color: theme.text, backgroundColor: theme.background },
                ]}
                value={formData.latitude}
                onChangeText={(value) => updateFormField('latitude', value)}
                placeholder="14.6349"
                placeholderTextColor={theme.icon + '80'}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: theme.text }]}>Longitud</Text>
              <TextInput
                style={[
                  styles.input,
                  { borderColor: theme.icon + '40', color: theme.text, backgroundColor: theme.background },
                ]}
                value={formData.longitude}
                onChangeText={(value) => updateFormField('longitude', value)}
                placeholder="-90.5069"
                placeholderTextColor={theme.icon + '80'}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: theme.text }]}>
                Ciudad <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: formErrors.city ? Colors.palette.error : theme.icon + '40',
                    color: theme.text,
                    backgroundColor: theme.background,
                  },
                ]}
                value={formData.city}
                onChangeText={(value) => updateFormField('city', value)}
                placeholder="Guatemala"
                placeholderTextColor={theme.icon + '80'}
              />
              {formErrors.city && (
                <Text style={styles.errorText}>{formErrors.city}</Text>
              )}
            </View>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: theme.text }]}>
                Estado <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: formErrors.state ? Colors.palette.error : theme.icon + '40',
                    color: theme.text,
                    backgroundColor: theme.background,
                  },
                ]}
                value={formData.state}
                onChangeText={(value) => updateFormField('state', value)}
                placeholder="Guatemala"
                placeholderTextColor={theme.icon + '80'}
              />
              {formErrors.state && (
                <Text style={styles.errorText}>{formErrors.state}</Text>
              )}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              Código Postal <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: formErrors.zip_code ? Colors.palette.error : theme.icon + '40',
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={formData.zip_code}
              onChangeText={(value) => updateFormField('zip_code', value)}
              placeholder="01001"
              placeholderTextColor={theme.icon + '80'}
            />
            {formErrors.zip_code && (
              <Text style={styles.errorText}>{formErrors.zip_code}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              Dirección <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  borderColor: formErrors.address ? Colors.palette.error : theme.icon + '40',
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={formData.address}
              onChangeText={(value) => updateFormField('address', value)}
              placeholder="Dirección completa de la sucursal"
              placeholderTextColor={theme.icon + '80'}
              multiline
              numberOfLines={3}
            />
            {formErrors.address && (
              <Text style={styles.errorText}>{formErrors.address}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Estado</Text>
            <View style={styles.statusSelector}>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  formData.status === 5 && { backgroundColor: Colors.palette.success + '20' },
                  { borderColor: formData.status === 5 ? Colors.palette.success : theme.icon + '40' },
                ]}
                onPress={() => updateFormField('status', 5)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    { color: formData.status === 5 ? Colors.palette.success : theme.icon },
                  ]}
                >
                  Activo
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  formData.status === 10 && { backgroundColor: Colors.palette.error + '20' },
                  { borderColor: formData.status === 10 ? Colors.palette.error : theme.icon + '40' },
                ]}
                onPress={() => updateFormField('status', 10)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    { color: formData.status === 10 ? Colors.palette.error : theme.icon },
                  ]}
                >
                  Inactivo
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: Colors.palette.secondary },
              submitting && { opacity: 0.6 },
            ]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Feather name="check-circle" size={18} color="#fff" />
                <Text style={styles.submitButtonText}>
                  {modalMode === 'create' ? 'Crear Sucursal' : 'Guardar Cambios'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SideModal>

      {/* Modal de Ver Detalles */}
      <SideModal
        visible={viewModalVisible}
        onClose={() => setViewModalVisible(false)}
        title="Detalles de Sucursal"
        theme={theme}
      >
        {selectedBranch && (
          <View style={styles.detailsContainer}>
            <DetailRow label="Nombre" value={selectedBranch.name} theme={theme} />
            <DetailRow label="Email" value={selectedBranch.email || '—'} theme={theme} />
            <DetailRow label="Teléfono" value={selectedBranch.phone || '—'} theme={theme} />
            <DetailRow
              label="Coordenadas"
              value={
                selectedBranch.latitude && selectedBranch.longitude
                  ? `${selectedBranch.latitude}, ${selectedBranch.longitude}`
                  : '—'
              }
              theme={theme}
            />
            <DetailRow label="Ciudad" value={selectedBranch.city} theme={theme} />
            <DetailRow label="Estado" value={selectedBranch.state} theme={theme} />
            <DetailRow label="Código Postal" value={selectedBranch.zip_code} theme={theme} />
            <DetailRow label="Dirección" value={selectedBranch.address} theme={theme} />
            <DetailRow
              label="Estado"
              value={
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: selectedBranch.status === 5 ? '#d1f4e0' : '#f4d1d1' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color:
                          selectedBranch.status === 5
                            ? Colors.palette.success
                            : Colors.palette.error,
                      },
                    ]}
                  >
                    {selectedBranch.status === 5 ? 'Activo' : 'Inactivo'}
                  </Text>
                </View>
              }
              theme={theme}
            />
          </View>
        )}
      </SideModal>

      {/* Modal de Confirmación de Eliminación */}
      <Modal
        animationType="fade"
        transparent
        visible={deleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.deleteModalOverlay}>
          <View style={[styles.deleteModalContent, { backgroundColor: theme.background }]}>
            <View style={[styles.deleteModalIcon, { backgroundColor: Colors.palette.error + '20' }]}>
              <Feather name="alert-triangle" size={32} color={Colors.palette.error} />
            </View>
            <Text style={[styles.deleteModalTitle, { color: theme.text }]}>
              {branchToDelete?.id === 1 ? 'No se puede eliminar' : 'Confirmar eliminación'}
            </Text>
            <Text style={[styles.deleteModalMessage, { color: theme.icon }]}>
              {branchToDelete?.id === 1 ? (
                <>
                  La sucursal{' '}
                  <Text style={{ fontWeight: '700', color: theme.text }}>
                    &quot;{branchToDelete?.name}&quot;
                  </Text>{' '}
                  es la sucursal predeterminada del sistema y no puede ser eliminada.
                </>
              ) : (
                <>
                  ¿Estás seguro de que deseas eliminar la sucursal{' '}
                  <Text style={{ fontWeight: '700', color: theme.text }}>
                    &quot;{branchToDelete?.name}&quot;
                  </Text>
                  ? Esta acción no se puede deshacer.
                </>
              )}
            </Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity
                style={[styles.deleteModalButton, { backgroundColor: theme.icon + '20', borderColor: theme.icon + '40', borderWidth: 1 }]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setBranchToDelete(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.deleteModalButtonText, { color: theme.text }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.deleteModalButton,
                  styles.deleteModalButtonDanger,
                  { backgroundColor: branchToDelete?.id === 1 ? '#BDBDBD' : Colors.palette.error },
                ]}
                onPress={confirmDelete}
                activeOpacity={0.8}
                disabled={branchToDelete?.id === 1}
              >
                <Feather name="trash-2" size={16} color="#fff" />
                <Text style={[styles.deleteModalButtonText, { color: '#fff' }]}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={hideToast}
      />
    </View>
  );
}

function DetailRow({ label, value, theme }) {
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color: theme.icon }]}>{label}</Text>
      {typeof value === 'string' ? (
        <Text style={[styles.detailValue, { color: theme.text }]}>{value}</Text>
      ) : (
        value
      )}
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
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 20,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formGroup: {
    marginBottom: 16,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  required: {
    color: Colors.palette.error,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    color: Colors.palette.error,
    fontSize: 12,
    marginTop: 4,
  },
  statusSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  statusOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  statusOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  detailsContainer: {
    gap: 16,
  },
  detailRow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 12,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  deleteModalContent: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  deleteModalIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  deleteModalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  deleteModalMessage: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 28,
  },
  deleteModalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  deleteModalButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalButtonDanger: {
    flexDirection: 'row',
    gap: 8,
  },
  deleteModalButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
