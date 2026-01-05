import { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Switch,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Toast } from '@/components/toast';
import { getSmsGateways, updateSmsGateway } from '@/services/sms-gateway-service';

export default function PasarelaSmsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [gateways, setGateways] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('twilio');
  const [hasChanges, setHasChanges] = useState(false);
  const [showMoreGateways, setShowMoreGateways] = useState(false);
  
  // Form data for each gateway
  const [formData, setFormData] = useState({});
  
  // Toast state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  useEffect(() => {
    loadGateways();
  }, [loadGateways]);

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ visible: false, message: '', type: 'success' });
  };

  const loadGateways = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getSmsGateways();
      const gatewaysData = response.data || [];
      setGateways(gatewaysData);
      
      // Initialize form data from gateways
      const initialFormData = {};
      gatewaysData.forEach((gateway) => {
        const slug = gateway.slug;
        initialFormData[slug] = {};
        
        gateway.options.forEach((option) => {
          initialFormData[slug][option.option] = option.value;
        });
      });
      
      setFormData(initialFormData);
      setHasChanges(false);
    } catch (error) {
      console.error('Error loading gateways:', error);
      showToast('No se pudieron cargar las pasarelas SMS', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleUpdateField = (gatewaySlug, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [gatewaySlug]: {
        ...prev[gatewaySlug],
        [field]: value,
      },
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    const currentGatewayData = formData[activeTab];
    
    if (!currentGatewayData) {
      showToast('No hay datos para guardar', 'error');
      return;
    }

    setSaving(true);
    try {
      const dataToSend = {
        sms_type: activeTab,
        ...currentGatewayData,
      };

      await updateSmsGateway(dataToSend);
      showToast('Configuración guardada correctamente', 'success');
      setHasChanges(false);
      loadGateways();
    } catch (error) {
      console.error('Error saving gateway:', error);
      const message = error.response?.data?.message || 'No se pudo guardar la configuración';
      showToast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const getCurrentGateway = () => {
    return gateways.find((g) => g.slug === activeTab);
  };

  const getGatewayIcon = (slug) => {
    switch (slug) {
      case 'twilio':
        return 'message-circle';
      case 'clickatell':
        return 'send';
      case 'nexmo':
        return 'smartphone';
      default:
        return 'message-square';
    }
  };

  const renderFieldByType = (option, gatewaySlug) => {
    const fieldValue = formData[gatewaySlug]?.[option.option] || '';
    
    // Si el campo es de tipo status (type: 10)
    if (option.type === 10 && option.activities) {
      const isEnabled = fieldValue === '5' || fieldValue === 5;
      
      return (
        <View style={styles.formGroup} key={option.id}>
          <View style={styles.statusRow}>
            <Text style={[styles.label, { color: theme.text }]}>
              {option.option.replace(/_/g, ' ').toUpperCase()}
            </Text>
            <View style={styles.switchContainer}>
              <Text
                style={[
                  styles.statusLabel,
                  { color: theme.icon },
                ]}
              >
                {isEnabled ? 'Habilitado' : 'Deshabilitado'}
              </Text>
              <Switch
                value={isEnabled}
                onValueChange={(value) =>
                  handleUpdateField(gatewaySlug, option.option, value ? '5' : '10')
                }
                trackColor={{ false: '#ccc', true: Colors.palette.primary + '60' }}
                thumbColor={isEnabled ? Colors.palette.primary : '#f4f3f4'}
              />
            </View>
          </View>
        </View>
      );
    }
    
    // Para campos de texto normales
    return (
      <View style={styles.formGroup} key={option.id}>
        <Text style={[styles.label, { color: theme.text }]}>
          {option.option.replace(/_/g, ' ').toUpperCase()}
        </Text>
        <TextInput
          style={[
            styles.input,
            { 
              borderColor: theme.icon + '40',
              color: theme.text,
              backgroundColor: theme.background,
            },
          ]}
          value={fieldValue}
          onChangeText={(value) => handleUpdateField(gatewaySlug, option.option, value)}
          placeholder={`Ingresa ${option.option.replace(/_/g, ' ')}`}
          placeholderTextColor={theme.icon + '80'}
          autoCapitalize="none"
        />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.tint} />
        </View>
      </View>
    );
  }

  const currentGateway = getCurrentGateway();
  const mainGateways = gateways.slice(0, 3);
  const moreGateways = gateways.slice(3);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Pasarela SMS</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {mainGateways.map((gateway) => (
            <TouchableOpacity
              key={gateway.slug}
              style={[
                styles.tab,
                activeTab === gateway.slug && styles.tabActive,
                {
                  borderBottomColor:
                    activeTab === gateway.slug ? Colors.palette.primary : 'transparent',
                },
              ]}
              onPress={() => setActiveTab(gateway.slug)}
              activeOpacity={0.8}
            >
              <Feather
                name={getGatewayIcon(gateway.slug)}
                size={18}
                color={activeTab === gateway.slug ? Colors.palette.primary : theme.icon}
              />
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === gateway.slug ? Colors.palette.primary : theme.icon },
                ]}
              >
                {gateway.name}
              </Text>
            </TouchableOpacity>
          ))}
          
          {moreGateways.length > 0 && (
            <View style={styles.moreGatewayContainer}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  showMoreGateways && styles.tabActive,
                  { 
                    borderBottomColor: showMoreGateways ? Colors.palette.primary : 'transparent',
                  },
                ]}
                onPress={() => setShowMoreGateways(!showMoreGateways)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={18}
                  color={showMoreGateways ? Colors.palette.primary : theme.icon}
                />
                <Text
                  style={[
                    styles.tabText,
                    { color: showMoreGateways ? Colors.palette.primary : theme.icon },
                  ]}
                >
                  Más Pasarelas
                </Text>
              </TouchableOpacity>
              
              {showMoreGateways && (
                <View style={[styles.dropdown, { backgroundColor: theme.background }]}>
                  {moreGateways.map((gateway, index) => (
                    <TouchableOpacity
                      key={gateway.slug}
                      style={[
                        styles.dropdownItem,
                        { 
                          backgroundColor: activeTab === gateway.slug 
                            ? Colors.palette.primary + '12' 
                            : 'transparent',
                          borderBottomWidth: index === moreGateways.length - 1 ? 0 : 1,
                        },
                      ]}
                      onPress={() => {
                        setActiveTab(gateway.slug);
                        setShowMoreGateways(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <Feather
                        name={getGatewayIcon(gateway.slug)}
                        size={16}
                        color={activeTab === gateway.slug ? Colors.palette.primary : theme.icon}
                      />
                      <Text
                        style={[
                          styles.dropdownItemText,
                          { color: activeTab === gateway.slug ? Colors.palette.primary : theme.text },
                        ]}
                      >
                        {gateway.name}
                      </Text>
                      {activeTab === gateway.slug && (
                        <Feather name="check" size={16} color={Colors.palette.primary} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>

        {/* Content */}
        {currentGateway && (
          <View style={styles.content}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {currentGateway.name}
            </Text>

            <View style={styles.form}>
              {currentGateway.options.map((option) =>
                renderFieldByType(option, currentGateway.slug)
              )}
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[
                styles.saveButton,
                { backgroundColor: Colors.palette.secondary },
                (saving || !hasChanges) && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={saving || !hasChanges}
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
        )}
      </ScrollView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={hideToast}
      />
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
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 14,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.palette.gray + '30',
    marginBottom: 24,
    alignItems: 'center',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
    borderBottomWidth: 2,
  },
  tabActive: {
    // borderBottomColor se aplica dinámicamente
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  moreGatewayContainer: {
    position: 'relative',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: 12,
    minWidth: 200,
    maxWidth: 250,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    zIndex: 1000,
    borderWidth: 1,
    borderColor: Colors.palette.gray + '20',
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.palette.gray + '15',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dropdownItemText: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  content: {
    gap: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  form: {
    gap: 20,
  },
  formGroup: {
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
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
    opacity: 0.5,
  },
  saveButtonText: {
    color: Colors.palette.textWhite,
    fontSize: 16,
    fontWeight: '600',
  },
});
