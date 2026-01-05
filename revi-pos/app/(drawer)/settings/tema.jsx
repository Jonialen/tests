import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';

export default function TemaScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [images, setImages] = useState({
    theme_logo: null,
    theme_favicon_logo: null,
    theme_footer_logo: null,
  });
  const [newImages, setNewImages] = useState({
    theme_logo: null,
    theme_favicon_logo: null,
    theme_footer_logo: null,
  });

  useEffect(() => {
    fetchThemeData();
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso requerido', 'Se necesita permiso para acceder a las imágenes');
      }
    }
  };

  const fetchThemeData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/setting/theme');
      if (response.data?.data) {
        setImages({
          theme_logo: response.data.data.theme_logo,
          theme_favicon_logo: response.data.data.theme_favicon_logo,
          theme_footer_logo: response.data.data.theme_footer_logo,
        });
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la información del tema');
      console.error('Error fetching theme data:', error);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async (imageType) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: imageType === 'theme_favicon_logo' ? [1, 1] : [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setNewImages(prev => ({
          ...prev,
          [imageType]: result.assets[0],
        }));
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
      console.error('Error picking image:', error);
    }
  };

  const handleSave = async () => {
    // Verificar si hay al menos una imagen nueva
    const hasNewImages = Object.values(newImages).some(img => img !== null);
    
    if (!hasNewImages) {
      Alert.alert('Aviso', 'No hay cambios para guardar');
      return;
    }

    try {
      setSaving(true);

      // Crear FormData
      const formData = new FormData();

      // Agregar imágenes que se seleccionaron
      Object.keys(newImages).forEach((key) => {
        if (newImages[key]) {
          const uri = newImages[key].uri;
          const filename = uri.split('/').pop();
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : 'image/jpeg';

          formData.append(key, {
            uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
            name: filename,
            type: type,
          });
        }
      });

      // Enviar con POST según la documentación
      await api.post('/admin/setting/theme', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      Alert.alert('Éxito', 'Tema actualizado correctamente');
      
      // Limpiar nuevas imágenes y recargar
      setNewImages({
        theme_logo: null,
        theme_favicon_logo: null,
        theme_footer_logo: null,
      });
      
      fetchThemeData();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'No se pudo guardar el tema';
      Alert.alert('Error', errorMessage);
      console.error('Error saving theme:', error);
    } finally {
      setSaving(false);
    }
  };

  const renderImageUpload = (imageType, label, dimensions) => {
    const currentImage = newImages[imageType] || images[imageType];
    const hasNewImage = newImages[imageType] !== null;

    return (
      <View style={styles.imageUploadContainer}>
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
        <Text style={[styles.dimensions, { color: theme.icon }]}>{dimensions}</Text>

        <View style={styles.imagePreviewRow}>
          {/* Botón seleccionar */}
          <TouchableOpacity
            style={[styles.selectButton, { borderColor: theme.icon + '30' }]}
            onPress={() => pickImage(imageType)}
            activeOpacity={0.7}
          >
            <Text style={[styles.selectButtonText, { color: theme.text }]}>
              Seleccionar archivo
            </Text>
          </TouchableOpacity>

          {/* Preview de la imagen */}
          <View style={styles.imagePreview}>
            {currentImage ? (
              <View style={styles.previewContainer}>
                <Image
                  source={{ uri: hasNewImage ? currentImage.uri : currentImage }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
                {!hasNewImage && (
                  <Text style={[styles.currentLabel, { color: theme.icon }]}>Imagen actual</Text>
                )}
                {hasNewImage && (
                  <Text style={[styles.newLabel, { color: theme.success }]}>Nueva imagen</Text>
                )}
              </View>
            ) : (
              <Text style={[styles.noImageText, { color: theme.icon }]}>
                Ningún archivo seleccionado
              </Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.tint} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={[styles.card, { backgroundColor: theme.background }]}>
        <Text style={[styles.title, { color: theme.text }]}>Tema</Text>

        <View style={styles.form}>
          {renderImageUpload('theme_logo', 'LOGO (128PX,43PX)', '128px x 43px')}
          {renderImageUpload('theme_favicon_logo', 'FAVICON (120PX,120PX)', '120px x 120px')}
          {renderImageUpload('theme_footer_logo', 'LOGO DEL PIE DE PÁGINA (144PX,48PX)', '144px x 48px')}

          {/* Botón Guardar */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: theme.secondary },
              saving && styles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}
          >
            {saving ? (
              <ActivityIndicator size="small" color={Colors.palette.textWhite} />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color={Colors.palette.textWhite} />
                <Text style={styles.saveButtonText}>Guardar</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    borderRadius: 12,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  form: {
    gap: 32,
  },
  imageUploadContainer: {
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  dimensions: {
    fontSize: 11,
    marginTop: -4,
  },
  imagePreviewRow: {
    gap: 12,
    marginTop: 8,
  },
  selectButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  selectButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  imagePreview: {
    minHeight: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContainer: {
    alignItems: 'center',
    gap: 8,
  },
  previewImage: {
    width: 200,
    height: 100,
    borderRadius: 8,
  },
  currentLabel: {
    fontSize: 11,
  },
  newLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  noImageText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
    marginTop: 8,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonIcon: {
    color: Colors.palette.textWhite,
    fontSize: 18,
    fontWeight: '700',
  },
  saveButtonText: {
    color: Colors.palette.textWhite,
    fontSize: 16,
    fontWeight: '600',
  },
});
