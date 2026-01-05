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
import { Picker } from '@react-native-picker/picker';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DataTable } from '@/components/data-table';
import { SideModal } from '@/components/side-modal';
import { Toast } from '@/components/toast';
import {
  getPosTerminals,
  createPosTerminal,
  updatePosTerminal,
  deletePosTerminal,
} from '@/services/pos-terminal-service';
import { getBranches } from '@/services/branch-settings-service';

export default function PasarelaDePagoScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [terminals, setTerminals] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedTerminal, setSelectedTerminal] = useState(null);
  
  // Filters
  const [filterBranch, setFilterBranch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    branch_id: '',
    code: '',
    name: '',
    type: 'cashier',
    status: 'active',
    location: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  
  // Delete confirmation modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [terminalToDelete, setTerminalToDelete] = useState(null);

  useEffect(() => {
    loadTerminals();
    loadBranches();
  }, [loadTerminals, loadBranches]);

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ visible: false, message: '', type: 'success' });
  };

  const loadBranches = useCallback(async () => {
    try {
      const response = await getBranches();
      setBranches(response.data || []);
    } catch (error) {
      console.error('Error loading branches:', error);
    }
  }, []);

  const loadTerminals = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterBranch) params.branch_id = filterBranch;
      if (filterType) params.type = filterType;
      if (filterStatus) params.status = filterStatus;
      
      const response = await getPosTerminals(params);
      setTerminals(response.data || []);
    } catch (error) {
      console.error('Error loading terminals:', error);
      showToast('No se pudieron cargar las terminales', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterBranch, filterType, filterStatus]);

  const handleCreate = () => {
    setModalMode('create');
    setFormData({
      branch_id: branches.length > 0 ? branches[0].id.toString() : '',
      code: '',
      name: '',
      type: 'cashier',
      status: 'active',
      location: '',
      notes: '',
    });
    setFormErrors({});
    setModalVisible(true);
  };

  const handleEdit = (terminal) => {
    setModalMode('edit');
    setSelectedTerminal(terminal);
    setFormData({
      branch_id: terminal.branch_id?.toString() || '',
      code: terminal.code || '',
      name: terminal.name || '',
      type: terminal.type || 'cashier',
      status: terminal.status || 'active',
      location: terminal.location || '',
      notes: terminal.notes || '',
    });
    setFormErrors({});
    setModalVisible(true);
  };

  const handleDelete = (terminal) => {
    setTerminalToDelete(terminal);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!terminalToDelete) return;
    
    try {
      await deletePosTerminal(terminalToDelete.id);
      showToast('Terminal eliminada correctamente', 'success');
      setDeleteModalVisible(false);
      setTerminalToDelete(null);
      loadTerminals();
    } catch (error) {
      console.error('Error deleting terminal:', error);
      const message = error.response?.data?.message || 'No se pudo eliminar la terminal';
      showToast(message, 'error');
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.branch_id) errors.branch_id = 'La sucursal es requerida';
    if (!formData.code.trim()) errors.code = 'El código es requerido';
    if (!formData.name.trim()) errors.name = 'El nombre es requerido';
    if (!formData.type) errors.type = 'El tipo es requerido';
    if (!formData.status) errors.status = 'El estado es requerido';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const dataToSend = {
        branch_id: parseInt(formData.branch_id),
        code: formData.code,
        name: formData.name,
        type: formData.type,
        status: formData.status,
        location: formData.location || null,
        notes: formData.notes || null,
      };

      if (modalMode === 'create') {
        await createPosTerminal(dataToSend);
        showToast('Terminal creada correctamente', 'success');
      } else {
        await updatePosTerminal(selectedTerminal.id, dataToSend);
        showToast('Terminal actualizada correctamente', 'success');
      }
      setModalVisible(false);
      loadTerminals();
    } catch (error) {
      console.error('Error saving terminal:', error);
      const message = error.response?.data?.message || 'No se pudo guardar la terminal';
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

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'active':
        return { backgroundColor: '#d1f4e0', color: Colors.palette.success };
      case 'inactive':
        return { backgroundColor: '#f4d1d1', color: Colors.palette.error };
      case 'maintenance':
        return { backgroundColor: '#fff3cd', color: '#856404' };
      default:
        return { backgroundColor: '#f5f5f5', color: '#666' };
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active':
        return 'Activo';
      case 'inactive':
        return 'Inactivo';
      case 'maintenance':
        return 'Mantenimiento';
      default:
        return status;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'cashier':
        return 'Cajero';
      case 'kiosk':
        return 'Kiosko';
      default:
        return type;
    }
  };

  const columns = [
    {
      key: 'code',
      label: 'CÓDIGO',
      flex: 1,
    },
    {
      key: 'name',
      label: 'NOMBRE',
      flex: 2,
    },
    {
      key: 'type',
      label: 'TIPO',
      flex: 1,
      render: (item) => (
        <View
          style={[
            styles.typeBadge,
            { backgroundColor: item.type === 'cashier' ? '#E3F2FD' : '#F3E5F5' },
          ]}
        >
          <Text
            style={[
              styles.typeBadgeText,
              { color: item.type === 'cashier' ? '#1976D2' : '#7B1FA2' },
            ]}
          >
            {getTypeLabel(item.type)}
          </Text>
        </View>
      ),
    },
    {
      key: 'status',
      label: 'ESTADO',
      flex: 1,
      render: (item) => {
        const badgeStyle = getStatusBadgeStyle(item.status);
        return (
          <View style={[styles.statusBadge, { backgroundColor: badgeStyle.backgroundColor }]}>
            <Text style={[styles.statusText, { color: badgeStyle.color }]}>
              {getStatusLabel(item.status)}
            </Text>
          </View>
        );
      },
    },
    {
      key: 'branch',
      label: 'SUCURSAL',
      flex: 1.5,
      render: (item) => (
        <Text style={{ color: theme.text }}>{item.branch?.name || '-'}</Text>
      ),
    },
    {
      key: 'location',
      label: 'UBICACIÓN',
      flex: 1,
      render: (item) => (
        <Text style={{ color: theme.text }}>{item.location || '-'}</Text>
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
            style={[styles.iconButton, { backgroundColor: '#FFEBEE' }]}
            onPress={(e) => {
              e.stopPropagation();
              handleDelete(item);
            }}
            activeOpacity={0.7}
          >
            <Feather name="trash-2" size={16} color={Colors.palette.error} />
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
            <Text style={[styles.title, { color: theme.text }]}>POS Terminals</Text>
          </View>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: Colors.palette.primary }]}
            onPress={handleCreate}
            activeOpacity={0.85}
          >
            <Feather name="plus-circle" size={18} color="#fff" />
            <Text style={styles.addButtonText}>Agregar Terminal</Text>
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <View style={styles.filters}>
          <View style={styles.filterGroup}>
            <Picker
              selectedValue={filterBranch}
              onValueChange={(value) => setFilterBranch(value)}
              style={[styles.picker, { color: theme.text }]}
            >
              <Picker.Item label="All Branches" value="" />
              {branches.map((branch) => (
                <Picker.Item key={branch.id} label={branch.name} value={branch.id.toString()} />
              ))}
            </Picker>
          </View>

          <View style={styles.filterGroup}>
            <Picker
              selectedValue={filterType}
              onValueChange={(value) => setFilterType(value)}
              style={[styles.picker, { color: theme.text }]}
            >
              <Picker.Item label="All Types" value="" />
              <Picker.Item label="Cajero" value="cashier" />
              <Picker.Item label="Kiosko" value="kiosk" />
            </Picker>
          </View>

          <View style={styles.filterGroup}>
            <Picker
              selectedValue={filterStatus}
              onValueChange={(value) => setFilterStatus(value)}
              style={[styles.picker, { color: theme.text }]}
            >
              <Picker.Item label="All Status" value="" />
              <Picker.Item label="Activo" value="active" />
              <Picker.Item label="Inactivo" value="inactive" />
              <Picker.Item label="Mantenimiento" value="maintenance" />
            </Picker>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.tint} />
          </View>
        ) : (
          <DataTable columns={columns} data={terminals} theme={theme} />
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
        title={modalMode === 'create' ? 'Agregar Terminal' : 'Editar Terminal'}
        theme={theme}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              Sucursal <Text style={styles.required}>*</Text>
            </Text>
            <View style={[
              styles.pickerContainer,
              { borderColor: formErrors.branch_id ? Colors.palette.error : theme.icon + '40' },
            ]}>
              <Picker
                selectedValue={formData.branch_id}
                onValueChange={(value) => updateFormField('branch_id', value)}
                style={[styles.pickerInput, { color: theme.text }]}
              >
                <Picker.Item label="Selecciona una sucursal" value="" />
                {branches.map((branch) => (
                  <Picker.Item key={branch.id} label={branch.name} value={branch.id.toString()} />
                ))}
              </Picker>
            </View>
            {formErrors.branch_id && (
              <Text style={styles.errorText}>{formErrors.branch_id}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              Código <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                { 
                  borderColor: formErrors.code ? Colors.palette.error : theme.icon + '40',
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={formData.code}
              onChangeText={(value) => updateFormField('code', value)}
              placeholder="Código de la terminal"
              placeholderTextColor={theme.icon + '80'}
              maxLength={20}
            />
            {formErrors.code && (
              <Text style={styles.errorText}>{formErrors.code}</Text>
            )}
          </View>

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
              placeholder="Nombre de la terminal"
              placeholderTextColor={theme.icon + '80'}
            />
            {formErrors.name && (
              <Text style={styles.errorText}>{formErrors.name}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              Tipo <Text style={styles.required}>*</Text>
            </Text>
            <View style={[styles.pickerContainer, { borderColor: theme.icon + '40' }]}>
              <Picker
                selectedValue={formData.type}
                onValueChange={(value) => updateFormField('type', value)}
                style={[styles.pickerInput, { color: theme.text }]}
              >
                <Picker.Item label="Cajero" value="cashier" />
                <Picker.Item label="Kiosko" value="kiosk" />
              </Picker>
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              Estado <Text style={styles.required}>*</Text>
            </Text>
            <View style={[styles.pickerContainer, { borderColor: theme.icon + '40' }]}>
              <Picker
                selectedValue={formData.status}
                onValueChange={(value) => updateFormField('status', value)}
                style={[styles.pickerInput, { color: theme.text }]}
              >
                <Picker.Item label="Activo" value="active" />
                <Picker.Item label="Inactivo" value="inactive" />
                <Picker.Item label="Mantenimiento" value="maintenance" />
              </Picker>
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Ubicación</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: theme.icon + '40',
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={formData.location}
              onChangeText={(value) => updateFormField('location', value)}
              placeholder="Ubicación de la terminal"
              placeholderTextColor={theme.icon + '80'}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Notas</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  borderColor: theme.icon + '40',
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={formData.notes}
              onChangeText={(value) => updateFormField('notes', value)}
              placeholder="Notas adicionales"
              placeholderTextColor={theme.icon + '80'}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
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
                {modalMode === 'create' ? 'Crear Terminal' : 'Guardar Cambios'}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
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
                ¿Eliminar terminal?
              </Text>
              <Text style={[styles.deleteModalMessage, { color: theme.icon }]}>
                {`¿Estás seguro de que deseas eliminar la terminal "${terminalToDelete?.name}"? Esta acción no se puede deshacer.`}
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
  filters: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  filterGroup: {
    flex: 1,
    minWidth: 150,
    borderWidth: 1,
    borderColor: Colors.palette.gray + '40',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    marginHorizontal: 5,
    height: 56,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  typeBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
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
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 56,
  },
  pickerInput: {
    marginHorizontal: 5,
    height: 56,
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
