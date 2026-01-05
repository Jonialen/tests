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
import { Feather } from '@expo/vector-icons';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Toast } from '@/components/toast';
import {
  getNotificationAlerts,
  updateNotificationAlerts,
} from '@/services/notification-alert-service';

export default function AlertaDeNotificacionesScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('sms'); // 'mail' | 'sms' | 'push'
  const [hasChanges, setHasChanges] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  useEffect(() => {
    loadNotificationAlerts();
  }, [loadNotificationAlerts]);

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
  };

  const hideToast = () => {
    setToast({ visible: false, message: '', type: 'success' });
  };

  const loadNotificationAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getNotificationAlerts();
      setNotifications(response.data || []);
      setHasChanges(false);
    } catch (error) {
      console.error('Error loading notification alerts:', error);
      showToast('No se pudieron cargar las alertas de notificación', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleToggleNotification = (id, field) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === id
          ? { ...notif, [field]: notif[field] === 5 ? 10 : 5 }
          : notif
      )
    );
    setHasChanges(true);
  };

  const handleUpdateMessage = (id, field, value) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === id ? { ...notif, [field]: value } : notif
      )
    );
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Solo enviamos los cambios necesarios según la API
      const updates = notifications.map((notif) => ({
        id: notif.id,
        mail_message: notif.mail_message,
        sms_message: notif.sms_message,
        push_notification_message: notif.push_notification_message,
        mail: notif.mail,
        sms: notif.sms,
        push_notification: notif.push_notification,
      }));

      await updateNotificationAlerts(updates);
      showToast('Configuración guardada correctamente', 'success');
      setHasChanges(false);
      loadNotificationAlerts();
    } catch (error) {
      console.error('Error saving notification alerts:', error);
      const message = error.response?.data?.message || 'No se pudo guardar la configuración';
      showToast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const getTabTitle = (tab) => {
    switch (tab) {
      case 'mail':
        return 'Correo';
      case 'sms':
        return 'SMS';
      case 'push':
        return 'Notificaciones Push';
      default:
        return '';
    }
  };

  const getMessageField = (tab) => {
    switch (tab) {
      case 'mail':
        return 'mail_message';
      case 'sms':
        return 'sms_message';
      case 'push':
        return 'push_notification_message';
      default:
        return '';
    }
  };

  const getStatusField = (tab) => {
    switch (tab) {
      case 'mail':
        return 'mail';
      case 'sms':
        return 'sms';
      case 'push':
        return 'push_notification';
      default:
        return '';
    }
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

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.text }]}>Alerta De Notificación</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'mail' && styles.tabActive,
            { borderBottomColor: activeTab === 'mail' ? Colors.palette.primary : 'transparent' },
          ]}
          onPress={() => setActiveTab('mail')}
          activeOpacity={0.8}
        >
          <Feather
            name="mail"
            size={18}
            color={activeTab === 'mail' ? Colors.palette.primary : theme.icon}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'mail' ? Colors.palette.primary : theme.icon },
            ]}
          >
            Correo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'sms' && styles.tabActive,
            { borderBottomColor: activeTab === 'sms' ? Colors.palette.primary : 'transparent' },
          ]}
          onPress={() => setActiveTab('sms')}
          activeOpacity={0.8}
        >
          <Feather
            name="message-circle"
            size={18}
            color={activeTab === 'sms' ? Colors.palette.primary : theme.icon}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'sms' ? Colors.palette.primary : theme.icon },
            ]}
          >
            SMS
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'push' && styles.tabActive,
            { borderBottomColor: activeTab === 'push' ? Colors.palette.primary : 'transparent' },
          ]}
          onPress={() => setActiveTab('push')}
          activeOpacity={0.8}
        >
          <Feather
            name="bell"
            size={18}
            color={activeTab === 'push' ? Colors.palette.primary : theme.icon}
          />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'push' ? Colors.palette.primary : theme.icon },
            ]}
          >
            Notificaciones Push
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          {getTabTitle(activeTab)} Notificación Mensajes
        </Text>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
          {notifications.map((notification) => (
            <View
              key={notification.id}
              style={[styles.notificationCard, { backgroundColor: theme.background }]}
            >
              <View style={styles.notificationHeader}>
                <View style={styles.notificationTitleRow}>
                  <Text style={[styles.notificationName, { color: theme.text }]}>
                    {notification.name}
                  </Text>
                  <View style={styles.statusRow}>
                    <Text
                      style={[
                        styles.statusLabel,
                        {
                          color:
                            notification[getStatusField(activeTab)] === 5
                              ? Colors.palette.secondary
                              : theme.icon,
                        },
                      ]}
                    >
                      {notification[getStatusField(activeTab)] === 5 ? 'ENCENDIDO' : 'APAGADO'}
                    </Text>
                    <Switch
                      value={notification[getStatusField(activeTab)] === 5}
                      onValueChange={() =>
                        handleToggleNotification(notification.id, getStatusField(activeTab))
                      }
                      trackColor={{ false: '#ccc', true: Colors.palette.secondary + '60' }}
                      thumbColor={
                        notification[getStatusField(activeTab)] === 5
                          ? Colors.palette.secondary
                          : '#f4f3f4'
                      }
                    />
                  </View>
                </View>
              </View>

              <View style={styles.messageContainer}>
                <TextInput
                  style={[
                    styles.messageInput,
                    {
                      borderColor: theme.icon + '40',
                      color: theme.text,
                      backgroundColor: theme.background,
                    },
                  ]}
                  value={notification[getMessageField(activeTab)] || ''}
                  onChangeText={(value) =>
                    handleUpdateMessage(notification.id, getMessageField(activeTab), value)
                  }
                  placeholder={`Mensaje de ${getTabTitle(activeTab).toLowerCase()}`}
                  placeholderTextColor={theme.icon + '80'}
                  multiline
                  numberOfLines={4}
                />
                <Text style={[styles.helpText, { color: theme.icon }]}>
                  Variables disponibles: {'{customer_name}'}, {'{token}'}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {hasChanges && (
          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: Colors.palette.secondary },
              saving && { opacity: 0.6 },
            ]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Feather name="check-circle" size={18} color="#fff" />
                <Text style={styles.saveButtonText}>Guardar</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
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
    padding: 24,
  },
  header: {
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 24,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 3,
  },
  tabActive: {
    // Estilo aplicado cuando el tab está activo
  },
  tabText: {
    fontWeight: '600',
    fontSize: 15,
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  scrollView: {
    flex: 1,
  },
  notificationCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  notificationHeader: {
    marginBottom: 12,
  },
  notificationTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  notificationName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  messageContainer: {
    gap: 8,
  },
  messageInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  helpText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
