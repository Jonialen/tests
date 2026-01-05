import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';

export default function EmpresaScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '',
    company_email: '',
    company_phone: '',
    company_website: '',
    company_city: '',
    company_state: '',
    company_country_code: '',
    company_zip_code: '',
    company_address: '',
  });

  useEffect(() => {
    fetchCompanyData();
  }, []);

  const fetchCompanyData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/setting/company');
      if (response.data?.data) {
        setFormData(response.data.data);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la información de la empresa');
      console.error('Error fetching company data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Validaciones básicas
    if (!formData.company_name?.trim()) {
      Alert.alert('Error', 'El nombre de la empresa es requerido');
      return;
    }
    if (!formData.company_email?.trim()) {
      Alert.alert('Error', 'El correo electrónico es requerido');
      return;
    }
    if (!formData.company_phone?.trim()) {
      Alert.alert('Error', 'El teléfono es requerido');
      return;
    }

    try {
      setSaving(true);
      await api.put('/admin/setting/company', formData);
      Alert.alert('Éxito', 'Información de la empresa actualizada correctamente');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'No se pudo guardar la información';
      Alert.alert('Error', errorMessage);
      console.error('Error saving company data:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
        <Text style={[styles.title, { color: theme.text }]}>Empresa</Text>

        <View style={styles.form}>
          {/* Nombre */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              NOMBRE <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
              value={formData.company_name}
              onChangeText={(value) => updateField('company_name', value)}
              placeholder="Nombre de la empresa"
              placeholderTextColor={theme.icon + '60'}
              maxLength={190}
            />
          </View>

          {/* Email */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              CORREO ELECTRÓNICO <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
              value={formData.company_email}
              onChangeText={(value) => updateField('company_email', value)}
              placeholder="correo@empresa.com"
              placeholderTextColor={theme.icon + '60'}
              keyboardType="email-address"
              autoCapitalize="none"
              maxLength={190}
            />
          </View>

          {/* Teléfono */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              TELÉFONO <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
              value={formData.company_phone}
              onChangeText={(value) => updateField('company_phone', value)}
              placeholder="+502 1234-5678"
              placeholderTextColor={theme.icon + '60'}
              keyboardType="phone-pad"
              maxLength={20}
            />
          </View>

          {/* Sitio Web */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>SITIO WEB</Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
              value={formData.company_website}
              onChangeText={(value) => updateField('company_website', value)}
              placeholder="https://tusitio.com"
              placeholderTextColor={theme.icon + '60'}
              keyboardType="url"
              autoCapitalize="none"
              maxLength={500}
            />
          </View>

          {/* Ciudad y Estado en dos columnas */}
          <View style={styles.rowContainer}>
            <View style={[styles.fieldContainer, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>
                CIUDAD <Text style={[styles.required, { color: theme.error }]}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
                value={formData.company_city}
                onChangeText={(value) => updateField('company_city', value)}
                placeholder="Ciudad"
                placeholderTextColor={theme.icon + '60'}
                maxLength={190}
              />
            </View>

            <View style={[styles.fieldContainer, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>
                ESTADO <Text style={[styles.required, { color: theme.error }]}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
                value={formData.company_state}
                onChangeText={(value) => updateField('company_state', value)}
                placeholder="Estado"
                placeholderTextColor={theme.icon + '60'}
                maxLength={190}
              />
            </View>
          </View>

          {/* Código de país y código postal en dos columnas */}
          <View style={styles.rowContainer}>
            <View style={[styles.fieldContainer, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>
                CÓDIGO DE PAÍS <Text style={[styles.required, { color: theme.error }]}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
                value={formData.company_country_code}
                onChangeText={(value) => updateField('company_country_code', value)}
                placeholder="GT"
                placeholderTextColor={theme.icon + '60'}
                autoCapitalize="characters"
                maxLength={190}
              />
            </View>

            <View style={[styles.fieldContainer, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>
                CÓDIGO POSTAL <Text style={[styles.required, { color: theme.error }]}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
                value={formData.company_zip_code}
                onChangeText={(value) => updateField('company_zip_code', value)}
                placeholder="01001"
                placeholderTextColor={theme.icon + '60'}
                maxLength={190}
              />
            </View>
          </View>

          {/* Dirección */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              DIRECCIÓN <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <TextInput
              style={[styles.textArea, { color: theme.text, borderColor: theme.icon + '30' }]}
              value={formData.company_address}
              onChangeText={(value) => updateField('company_address', value)}
              placeholder="Dirección completa"
              placeholderTextColor={theme.icon + '60'}
              multiline
              numberOfLines={3}
              maxLength={500}
            />
          </View>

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
    gap: 20,
  },
  fieldContainer: {
    gap: 8,
  },
  rowContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  required: {
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    minHeight: 80,
    textAlignVertical: 'top',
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
