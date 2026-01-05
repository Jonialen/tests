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
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';
import dateFormatEnum from '@/constants/enums/dateFormatEnum';
import timeFormatEnum from '@/constants/enums/timeFormatEnum';

export default function SitioScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [branches, setBranches] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [smsGateways, setSmsGateways] = useState([]);
  const [timezones, setTimezones] = useState([]);
  
  const [formData, setFormData] = useState({
    site_date_format: 'd-m-Y',
    site_time_format: '12 Hour (8:31 PM)',
    site_default_timezone: 'America/Guatemala',
    site_default_branch: '',
    site_default_language: '',
    site_default_sms_gateway: '',
    site_currency_position: '',
    site_digit_after_decimal_point: 2,
    site_email_verification: 10,
    site_phone_verification: 10,
    site_language_switch: 10,
    site_app_debug: 10,
    site_auto_update: 10,
    site_online_payment_gateway: 10,
    site_google_map_key: '',
    site_food_preparation_time: 30,
    site_default_currency: '',
  });

  const currencyPositions = [
    { label: '(Q) Izquierda', value: 5 },
    { label: 'Derecha (Q)', value: 10 },
  ];

  useEffect(() => {
    fetchSiteData();
    fetchBranches();
    fetchCurrencies();
    fetchLanguages();
    fetchSmsGateways();
    fetchTimezones();
  }, []);

  const fetchTimezones = async () => {
    try {
      const response = await api.get('/admin/timezone');
      if (response.data?.data) {
        setTimezones(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching timezones:', error);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await api.get('/admin/setting/branch');
      if (response.data?.data) {
        setBranches(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const fetchCurrencies = async () => {
    try {
      const response = await api.get('/admin/setting/currency');
      if (response.data?.data) {
        setCurrencies(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching currencies:', error);
    }
  };

  const fetchLanguages = async () => {
    try {
      const response = await api.get('/admin/setting/language');
      if (response.data?.data) {
        setLanguages(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching languages:', error);
    }
  };

  const fetchSmsGateways = async () => {
    try {
      const response = await api.get('/admin/setting/sms-gateway');
      if (response.data?.data) {
        setSmsGateways(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching SMS gateways:', error);
    }
  };

  const fetchSiteData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/setting/site');
      if (response.data?.data) {
        // Normalizar valores numéricos para asegurar comparaciones correctas
        const normalizedData = {
          ...response.data.data,
          site_email_verification: Number(response.data.data.site_email_verification),
          site_phone_verification: Number(response.data.data.site_phone_verification),
          site_language_switch: Number(response.data.data.site_language_switch),
          site_app_debug: Number(response.data.data.site_app_debug),
          site_auto_update: Number(response.data.data.site_auto_update),
          site_online_payment_gateway: Number(response.data.data.site_online_payment_gateway),
          site_currency_position: Number(response.data.data.site_currency_position),
        };
        setFormData(normalizedData);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la información del sitio');
      console.error('Error fetching site data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await api.put('/admin/setting/site', formData);
      Alert.alert('Éxito', 'Configuración del sitio actualizada correctamente');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'No se pudo guardar la información';
      Alert.alert('Error', errorMessage);
      console.error('Error saving site data:', error);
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
        <Text style={[styles.title, { color: theme.text }]}>Sitio</Text>

        <View style={styles.form}>
          {/* Formato de Fecha y Hora */}
          <View style={styles.rowContainer}>
            <View style={[styles.fieldContainer, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>
                FORMATO DE FECHA <Text style={[styles.required, { color: theme.error }]}>*</Text>
              </Text>
              <View style={[styles.pickerContainer, { borderColor: theme.icon + '30' }]}>
                <Picker
                  selectedValue={formData.site_date_format}
                  onValueChange={(value) => updateField('site_date_format', value)}
                  style={[styles.picker, { color: theme.text }]}
                >
                  {dateFormatEnum.map((format) => (
                    <Picker.Item key={format.id} label={format.name} value={format.id} />
                  ))}
                </Picker>
              </View>
            </View>

            <View style={[styles.fieldContainer, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>
                FORMATO DE HORA <Text style={[styles.required, { color: theme.error }]}>*</Text>
              </Text>
              <View style={[styles.pickerContainer, { borderColor: theme.icon + '30' }]}>
                <Picker
                  selectedValue={formData.site_time_format}
                  onValueChange={(value) => updateField('site_time_format', value)}
                  style={[styles.picker, { color: theme.text }]}
                >
                  {timeFormatEnum.map((format) => (
                    <Picker.Item key={format.id} label={format.name} value={format.id} />
                  ))}
                </Picker>
              </View>
            </View>
          </View>

          {/* Zona Horaria */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              ZONA HORARIA PREDETERMINADA <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <View style={[styles.pickerContainer, { borderColor: theme.icon + '30' }]}>
              <Picker
                selectedValue={formData.site_default_timezone}
                onValueChange={(value) => updateField('site_default_timezone', value)}
                style={[styles.picker, { color: theme.text }]}
              >
                <Picker.Item label="Seleccionar zona horaria" value="" />
                {timezones.map((tz) => (
                  <Picker.Item key={tz.id} label={tz.name} value={tz.name} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Sucursal Predeterminada */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              SUCURSAL PREDETERMINADA <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <View style={[styles.pickerContainer, { borderColor: theme.icon + '30' }]}>
              <Picker
                selectedValue={formData.site_default_branch}
                onValueChange={(value) => updateField('site_default_branch', value)}
                style={[styles.picker, { color: theme.text }]}
              >
                <Picker.Item label="Seleccionar sucursal" value="" />
                {branches.map((branch) => (
                  <Picker.Item 
                    key={branch.id} 
                    label={branch.name} 
                    value={branch.id} 
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Idioma Predeterminado */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              IDIOMA PREDETERMINADO <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <View style={[styles.pickerContainer, { borderColor: theme.icon + '30' }]}>
              <Picker
                selectedValue={formData.site_default_language}
                onValueChange={(value) => updateField('site_default_language', value)}
                style={[styles.picker, { color: theme.text }]}
              >
                <Picker.Item label="Seleccionar idioma" value="" />
                {languages.map((language) => (
                  <Picker.Item 
                    key={language.id} 
                    label={language.name} 
                    value={language.id} 
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Pasarela SMS Predeterminada */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>PASARELA SMS PREDETERMINADA</Text>
            <View style={[styles.pickerContainer, { borderColor: theme.icon + '30' }]}>
              <Picker
                selectedValue={formData.site_default_sms_gateway}
                onValueChange={(value) => updateField('site_default_sms_gateway', value)}
                style={[styles.picker, { color: theme.text }]}
              >
                <Picker.Item label="Seleccionar pasarela" value="" />
                {smsGateways.map((gateway) => (
                  <Picker.Item 
                    key={gateway.id} 
                    label={gateway.name} 
                    value={gateway.id} 
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* Dígitos después del punto decimal */}
          <View style={styles.rowContainer}>
            <View style={[styles.fieldContainer, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>
                DECIMALES (EJ: 0.00) <Text style={[styles.required, { color: theme.error }]}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
                value={String(formData.site_digit_after_decimal_point)}
                onChangeText={(value) => updateField('site_digit_after_decimal_point', value)}
                placeholder="2"
                placeholderTextColor={theme.icon + '60'}
                keyboardType="numeric"
              />
            </View>

            <View style={[styles.fieldContainer, styles.halfWidth]}>
              <Text style={[styles.label, { color: theme.text }]}>
                MONEDA PREDETERMINADA <Text style={[styles.required, { color: theme.error }]}>*</Text>
              </Text>
              <View style={[styles.pickerContainer, { borderColor: theme.icon + '30' }]}>
                <Picker
                  selectedValue={formData.site_default_currency}
                  onValueChange={(value) => updateField('site_default_currency', value)}
                  style={[styles.picker, { color: theme.text }]}
                >
                  <Picker.Item label="Seleccionar moneda" value="" />
                  {currencies.map((currency) => (
                    <Picker.Item 
                      key={currency.id} 
                      label={`${currency.name} (${currency.code})`} 
                      value={currency.id} 
                    />
                  ))}
                </Picker>
              </View>
            </View>
          </View>

          {/* Posición de la Moneda */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              POSICIÓN DE LA MONEDA <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <View style={[styles.pickerContainer, { borderColor: theme.icon + '30' }]}>
              <Picker
                selectedValue={String(formData.site_currency_position)}
                onValueChange={(value) => updateField('site_currency_position', value)}
                style={[styles.picker, { color: theme.text }]}
              >
                {currencyPositions.map((pos) => (
                  <Picker.Item key={pos.value} label={pos.label} value={pos.value} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Tiempo de Preparación */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              TIEMPO DE PREPARACIÓN ( EN MINUTOS ) <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.icon + '30' }]}
              value={String(formData.site_food_preparation_time)}
              onChangeText={(value) => updateField('site_food_preparation_time', value)}
              placeholder="30"
              placeholderTextColor={theme.icon + '60'}
              keyboardType="numeric"
            />
          </View>

          {/* Pasarela de Pago en Línea */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              PASARELA DE PAGO EN LÍNEA <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <View style={styles.switchRow}>
              <View style={styles.switchOption}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.site_online_payment_gateway === 5 && [
                      styles.radioButtonSelected,
                      { backgroundColor: theme.secondary },
                    ],
                  ]}
                  onPress={() => updateField('site_online_payment_gateway', 5)}
                >
                  {formData.site_online_payment_gateway === 5 && (
                    <View style={styles.radioButtonInner} />
                  )}
                </TouchableOpacity>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Habilitar</Text>
              </View>
              <View style={styles.switchOption}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.site_online_payment_gateway === 10 && [
                      styles.radioButtonSelected,
                      { backgroundColor: theme.secondary },
                    ],
                  ]}
                  onPress={() => updateField('site_online_payment_gateway', 10)}
                >
                  {formData.site_online_payment_gateway === 10 && (
                    <View style={styles.radioButtonInner} />
                  )}
                </TouchableOpacity>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Deshabilitar</Text>
              </View>
            </View>
          </View>

          {/* Verificación de Correo */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              VERIFICACIÓN DE CORREO <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <View style={styles.switchRow}>
              <View style={styles.switchOption}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.site_email_verification === 5 && [
                      styles.radioButtonSelected,
                      { backgroundColor: theme.secondary },
                    ],
                  ]}
                  onPress={() => updateField('site_email_verification', 5)}
                >
                  {formData.site_email_verification === 5 && (
                    <View style={styles.radioButtonInner} />
                  )}
                </TouchableOpacity>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Habilitar</Text>
              </View>
              <View style={styles.switchOption}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.site_email_verification === 10 && [
                      styles.radioButtonSelected,
                      { backgroundColor: theme.secondary },
                    ],
                  ]}
                  onPress={() => updateField('site_email_verification', 10)}
                >
                  {formData.site_email_verification === 10 && (
                    <View style={styles.radioButtonInner} />
                  )}
                </TouchableOpacity>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Deshabilitar</Text>
              </View>
            </View>
          </View>

          {/* Verificación de Teléfono */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              VERIFICACIÓN DE TELÉFONO <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <View style={styles.switchRow}>
              <View style={styles.switchOption}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.site_phone_verification === 5 && [
                      styles.radioButtonSelected,
                      { backgroundColor: theme.secondary },
                    ],
                  ]}
                  onPress={() => updateField('site_phone_verification', 5)}
                >
                  {formData.site_phone_verification === 5 && (
                    <View style={styles.radioButtonInner} />
                  )}
                </TouchableOpacity>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Habilitar</Text>
              </View>
              <View style={styles.switchOption}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.site_phone_verification === 10 && [
                      styles.radioButtonSelected,
                      { backgroundColor: theme.secondary },
                    ],
                  ]}
                  onPress={() => updateField('site_phone_verification', 10)}
                >
                  {formData.site_phone_verification === 10 && (
                    <View style={styles.radioButtonInner} />
                  )}
                </TouchableOpacity>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Deshabilitar</Text>
              </View>
            </View>
          </View>

          {/* Depuración de la App */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: theme.text }]}>
              DEPURACIÓN DE LA APP <Text style={[styles.required, { color: theme.error }]}>*</Text>
            </Text>
            <View style={styles.switchRow}>
              <View style={styles.switchOption}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.site_app_debug === 5 && [
                      styles.radioButtonSelected,
                      { backgroundColor: theme.secondary },
                    ],
                  ]}
                  onPress={() => updateField('site_app_debug', 5)}
                >
                  {formData.site_app_debug === 5 && (
                    <View style={styles.radioButtonInner} />
                  )}
                </TouchableOpacity>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Habilitar</Text>
              </View>
              <View style={styles.switchOption}>
                <TouchableOpacity
                  style={[
                    styles.radioButton,
                    formData.site_app_debug === 10 && [
                      styles.radioButtonSelected,
                      { backgroundColor: theme.secondary },
                    ],
                  ]}
                  onPress={() => updateField('site_app_debug', 10)}
                >
                  {formData.site_app_debug === 10 && (
                    <View style={styles.radioButtonInner} />
                  )}
                </TouchableOpacity>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Deshabilitar</Text>
              </View>
            </View>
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
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 56,
  },
  picker: {
    marginHorizontal: 5,
    height: 56,
  },
  switchRow: {
    flexDirection: 'row',
    gap: 24,
    paddingVertical: 8,
  },
  switchOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: {
    borderColor: 'transparent',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.palette.textWhite,
  },
  switchLabel: {
    fontSize: 14,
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
