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
  getTaxes,
  getTaxById,
  createTax,
  updateTax,
  deleteTax,
} from '@/services/tax-service';

export default function ImpuestosScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [taxes, setTaxes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedTax, setSelectedTax] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    tax_rate: '',
    status: 5,
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  
  // Delete confirmation modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [taxToDelete, setTaxToDelete] = useState(null);

  useEffect(() => {
    loadTaxes();
  }, [loadTaxes]);

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ visible: false, message: '', type: 'success' });
  };

  const loadTaxes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getTaxes();
      setTaxes(response.data || []);
    } catch (error) {
      console.error('Error loading taxes:', error);
      showToast('No se pudieron cargar los impuestos', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCreate = () => {
    setModalMode('create');
    setFormData({
      name: '',
      code: '',
      tax_rate: '',
      status: 5,
    });
    setFormErrors({});
    setModalVisible(true);
  };

  const handleEdit = (tax) => {
    setModalMode('edit');
    setSelectedTax(tax);
    setFormData({
      name: tax.name || '',
      code: tax.code || '',
      tax_rate: tax.tax_rate?.toString() || '',
      status: tax.status ?? 5,
    });
    setFormErrors({});
    setModalVisible(true);
  };

  const handleView = async (tax) => {
    try {
      const response = await getTaxById(tax.id);
      setSelectedTax(response.data);
      setViewModalVisible(true);
    } catch (error) {
      console.error('Error loading tax details:', error);
      showToast('No se pudieron cargar los detalles del impuesto', 'error');
    }
  };

  const handleDelete = (tax) => {
    setTaxToDelete(tax);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!taxToDelete) return;
    
    try {
      await deleteTax(taxToDelete.id);
      showToast('Impuesto eliminado correctamente', 'success');
      setDeleteModalVisible(false);
      setTaxToDelete(null);
      loadTaxes();
    } catch (error) {
      console.error('Error deleting tax:', error);
      showToast('No se pudo eliminar el impuesto', 'error');
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'El nombre es requerido';
    if (!formData.code.trim()) errors.code = 'El código es requerido';
    if (!formData.tax_rate.trim()) {
      errors.tax_rate = 'La tasa de impuesto es requerida';
    } else if (isNaN(parseFloat(formData.tax_rate))) {
      errors.tax_rate = 'Debe ser un número válido';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const dataToSubmit = {
        ...formData,
        tax_rate: parseFloat(formData.tax_rate),
      };

      if (modalMode === 'create') {
        await createTax(dataToSubmit);
        showToast('Impuesto creado correctamente', 'success');
      } else {
        await updateTax(selectedTax.id, dataToSubmit);
        showToast('Impuesto actualizado correctamente', 'success');
      }
      setModalVisible(false);
      loadTaxes();
    } catch (error) {
      console.error('Error saving tax:', error);
      const message = error.response?.data?.message || 'No se pudo guardar el impuesto';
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
      key: 'code',
      label: 'CÓDIGO',
      flex: 1.5,
    },
    {
      key: 'tax_rate',
      label: 'TASA DE IMPUESTO',
      flex: 1.5,
      render: (item) => (
        <Text style={[styles.cellText, { color: theme.text }]}>
          {parseFloat(item.tax_rate).toFixed(2)}%
        </Text>
      ),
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
            <Text style={[styles.title, { color: theme.text }]}>Impuestos</Text>
          </View>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: Colors.palette.primary }]}
            onPress={handleCreate}
            activeOpacity={0.85}
          >
            <Feather name="plus-circle" size={18} color="#fff" />
            <Text style={styles.addButtonText}>Agregar Impuesto</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.tint} />
          </View>
        ) : (
          <DataTable columns={columns} data={taxes} theme={theme} onRowPress={handleView} />
        )}
      </ScrollView>

      {/* Modal de Crear/Editar */}
      <SideModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={modalMode === 'create' ? 'Agregar Impuesto' : 'Editar Impuesto'}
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
              placeholder="Nombre del impuesto"
              placeholderTextColor={theme.icon + '80'}
            />
            {formErrors.name && (
              <Text style={styles.errorText}>{formErrors.name}</Text>
            )}
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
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
                placeholder="IVA"
                placeholderTextColor={theme.icon + '80'}
              />
              {formErrors.code && (
                <Text style={styles.errorText}>{formErrors.code}</Text>
              )}
            </View>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: theme.text }]}>
                Tasa (%) <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: formErrors.tax_rate ? Colors.palette.error : theme.icon + '40',
                    color: theme.text,
                    backgroundColor: theme.background,
                  },
                ]}
                value={formData.tax_rate}
                onChangeText={(value) => updateFormField('tax_rate', value)}
                placeholder="12.00"
                placeholderTextColor={theme.icon + '80'}
                keyboardType="decimal-pad"
              />
              {formErrors.tax_rate && (
                <Text style={styles.errorText}>{formErrors.tax_rate}</Text>
              )}
            </View>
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
                  {modalMode === 'create' ? 'Crear Impuesto' : 'Guardar Cambios'}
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
        title="Detalles de Impuesto"
        theme={theme}
      >
        {selectedTax && (
          <View style={styles.detailsContainer}>
            <DetailRow label="Nombre" value={selectedTax.name} theme={theme} />
            <DetailRow label="Código" value={selectedTax.code} theme={theme} />
            <DetailRow
              label="Tasa de Impuesto"
              value={`${selectedTax.tax_rate}%`}
              theme={theme}
            />
            <DetailRow
              label="Estado"
              value={
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: selectedTax.status === 5 ? '#d1f4e0' : '#f4d1d1' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color:
                          selectedTax.status === 5
                            ? Colors.palette.success
                            : Colors.palette.error,
                      },
                    ]}
                  >
                    {selectedTax.status === 5 ? 'Activo' : 'Inactivo'}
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
              Confirmar eliminación
            </Text>
            <Text style={[styles.deleteModalMessage, { color: theme.icon }]}>
              ¿Estás seguro de que deseas eliminar el impuesto{' '}
              <Text style={{ fontWeight: '700', color: theme.text }}>
                &quot;{taxToDelete?.name}&quot;
              </Text>
              ? Esta acción no se puede deshacer.
            </Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity
                style={[styles.deleteModalButton, { backgroundColor: theme.icon + '20', borderColor: theme.icon + '40', borderWidth: 1 }]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setTaxToDelete(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.deleteModalButtonText, { color: theme.text }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.deleteModalButton,
                  styles.deleteModalButtonDanger,
                  { backgroundColor: Colors.palette.error },
                ]}
                onPress={confirmDelete}
                activeOpacity={0.8}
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
  cellText: {
    fontSize: 16,
    fontWeight: '500',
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
