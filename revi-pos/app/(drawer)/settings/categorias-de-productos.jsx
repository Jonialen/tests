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
  Image,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DataTable } from '@/components/data-table';
import { SideModal } from '@/components/side-modal';
import { Toast } from '@/components/toast';
import {
  getProductCategories,
  getProductCategoryById,
  createProductCategory,
  updateProductCategory,
  deleteProductCategory,
} from '@/services/product-category-service';

export default function CategoriasDeProductosScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    priority: '',
    status: 5,
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  
  // Delete confirmation modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ visible: false, message: '', type: 'success' });
  };

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getProductCategories();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
      showToast('No se pudieron cargar las categorías', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCreate = () => {
    setModalMode('create');
    setFormData({
      name: '',
      description: '',
      priority: '',
      status: 5,
    });
    setSelectedImage(null);
    setFormErrors({});
    setModalVisible(true);
  };

  const handleEdit = (category) => {
    setModalMode('edit');
    setSelectedCategory(category);
    setFormData({
      name: category.name || '',
      description: category.description || '',
      priority: category.priority?.toString() || '',
      status: category.status ?? 5,
    });
    setSelectedImage(null);
    setFormErrors({});
    setModalVisible(true);
  };

  const handleView = async (category) => {
    try {
      const response = await getProductCategoryById(category.id);
      setSelectedCategory(response.data);
      setViewModalVisible(true);
    } catch (error) {
      console.error('Error loading category details:', error);
      showToast('No se pudo cargar la categoría', 'error');
    }
  };

  const handleDelete = (category) => {
    setCategoryToDelete(category);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      await deleteProductCategory(categoryToDelete.id);
      showToast('Categoría eliminada correctamente', 'success');
      loadCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      showToast('No se pudo eliminar la categoría', 'error');
    } finally {
      setDeleteModalVisible(false);
      setCategoryToDelete(null);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'El nombre es requerido';
    }

    if (!formData.priority || isNaN(formData.priority) || parseInt(formData.priority) < 0) {
      errors.priority = 'La prioridad debe ser un número mayor o igual a 0';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description || '');
      formDataToSend.append('priority', formData.priority.toString());
      formDataToSend.append('status', formData.status.toString());

      if (selectedImage) {
        // React Native necesita el objeto completo para FormData
        formDataToSend.append('image', {
          uri: selectedImage.uri,
          name: selectedImage.fileName || `image_${Date.now()}.jpg`,
          type: selectedImage.mimeType || 'image/jpeg',
        });
      }

      if (modalMode === 'create') {
        await createProductCategory(formDataToSend);
        showToast('Categoría creada correctamente', 'success');
      } else {
        await updateProductCategory(selectedCategory.id, formDataToSend);
        showToast('Categoría actualizada correctamente', 'success');
      }

      setModalVisible(false);
      loadCategories();
    } catch (error) {
      console.error('Error submitting category:', error);
      showToast(
        modalMode === 'create'
          ? 'No se pudo crear la categoría'
          : 'No se pudo actualizar la categoría',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateFormField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      showToast('Se necesitan permisos para acceder a la galería', 'error');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0]);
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
            <Text style={[styles.title, { color: theme.text }]}>Categorías de Productos</Text>
          </View>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: Colors.palette.primary }]}
            onPress={handleCreate}
            activeOpacity={0.85}
          >
            <Feather name="plus-circle" size={18} color="#fff" />
            <Text style={styles.addButtonText}>Agregar Categoría</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.tint} />
          </View>
        ) : (
          <DataTable columns={columns} data={categories} theme={theme} onRowPress={handleView} />
        )}
      </ScrollView>

      {/* Modal de Crear/Editar */}
      <SideModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={modalMode === 'create' ? 'Agregar Categoría' : 'Editar Categoría'}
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
              placeholder="Nombre de la categoría"
              placeholderTextColor={theme.icon + '80'}
            />
            {formErrors.name && (
              <Text style={styles.errorText}>{formErrors.name}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Descripción</Text>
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
              value={formData.description}
              onChangeText={(value) => updateFormField('description', value)}
              placeholder="Descripción de la categoría"
              placeholderTextColor={theme.icon + '80'}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Imagen</Text>
            <TouchableOpacity
              style={[styles.imagePickerButton, { borderColor: theme.icon + '40' }]}
              onPress={pickImage}
              activeOpacity={0.7}
            >
              {selectedImage ? (
                <View style={styles.imagePreviewContainer}>
                  <Image source={{ uri: selectedImage.uri }} style={styles.imagePreview} />
                  <View style={styles.imageOverlay}>
                    <Feather name="edit-2" size={20} color="#fff" />
                    <Text style={styles.imageOverlayText}>Cambiar imagen</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.imagePickerContent}>
                  <Feather name="image" size={32} color={theme.icon} />
                  <Text style={[styles.imagePickerText, { color: theme.icon }]}>
                    Seleccionar imagen
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: theme.text }]}>
              Prioridad <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: formErrors.priority ? Colors.palette.error : theme.icon + '40',
                  color: theme.text,
                  backgroundColor: theme.background,
                },
              ]}
              value={formData.priority}
              onChangeText={(value) => updateFormField('priority', value)}
              placeholder="0"
              placeholderTextColor={theme.icon + '80'}
              keyboardType="numeric"
            />
            {formErrors.priority && (
              <Text style={styles.errorText}>{formErrors.priority}</Text>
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
            activeOpacity={0.8}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {modalMode === 'create' ? 'Crear Categoría' : 'Guardar Cambios'}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </SideModal>

      {/* Modal de Vista */}
      <SideModal
        visible={viewModalVisible}
        onClose={() => setViewModalVisible(false)}
        title="Detalles de la Categoría"
        theme={theme}
      >
        {selectedCategory && (
          <View style={styles.detailsContainer}>
            <DetailRow label="Nombre" value={selectedCategory.name} theme={theme} />
            <DetailRow label="Descripción" value={selectedCategory.description || '-'} theme={theme} />
            <DetailRow label="Prioridad" value={selectedCategory.priority?.toString() || '0'} theme={theme} />
            <DetailRow
              label="Estado"
              value={
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: selectedCategory.status === 5 ? '#d1f4e0' : '#f4d1d1' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: selectedCategory.status === 5 ? Colors.palette.success : Colors.palette.error },
                    ]}
                  >
                    {selectedCategory.status === 5 ? 'Activo' : 'Inactivo'}
                  </Text>
                </View>
              }
              theme={theme}
            />
            {selectedCategory.cover && (
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: selectedCategory.cover }}
                  style={styles.categoryImage}
                  resizeMode="cover"
                />
              </View>
            )}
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
              ¿Estás seguro de que deseas eliminar la categoría{' '}
              <Text style={{ fontWeight: '700', color: theme.text }}>
                &quot;{categoryToDelete?.name}&quot;
              </Text>
              ? Esta acción no se puede deshacer.
            </Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity
                style={[styles.deleteModalButton, { backgroundColor: theme.icon + '20', borderColor: theme.icon + '40', borderWidth: 1 }]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setCategoryToDelete(null);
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
    minHeight: 100,
  },
  imagePickerButton: {
    borderWidth: 1,
    borderRadius: 10,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  imagePickerContent: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePickerText: {
    marginTop: 8,
    fontSize: 14,
  },
  imagePreviewContainer: {
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: 200,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageOverlayText: {
    color: '#fff',
    marginTop: 4,
    fontSize: 14,
    fontWeight: '600',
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
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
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
  imageContainer: {
    marginBottom: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  categoryImage: {
    width: '40%',
    height: 200,
  },
  detailRow: {
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  deleteModalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  deleteModalIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  deleteModalMessage: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  deleteModalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  deleteModalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalButtonDanger: {
    flexDirection: 'row',
    gap: 8,
  },
  deleteModalButtonText: {
    fontWeight: '600',
    fontSize: 15,
  },
});
