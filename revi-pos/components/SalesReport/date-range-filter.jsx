import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  Pressable,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';

/**
 * Date Range Filter Component
 * Simplified date range picker for filtering purposes
 * Controlled component - all state managed by parent
 */
export function DateRangeFilter({ fromDate, toDate, onFromDateChange, onToDateChange, theme }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(null);
  const [tempEndDate, setTempEndDate] = useState(null);

  /**
   * Parse string date to Date object
   */
  const parseDate = (dateString) => {
    if (!dateString) return new Date();
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  /**
   * Format Date object to string YYYY-MM-DD
   */
  const formatDateToString = (date) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  /**
   * Format date for display DD/MM/YYYY
   */
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = parseDate(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  /**
   * Get display text
   */
  const getDisplayText = () => {
    if (!fromDate || !toDate) return 'Seleccionar rango de fechas';
    return `${formatDate(fromDate)} - ${formatDate(toDate)}`;
  };

  /**
   * Presets
   */
  const presets = [
    {
      label: 'Hoy',
      getValue: () => {
        const today = new Date();
        return [formatDateToString(today), formatDateToString(today)];
      },
    },
    {
      label: 'Este mes',
      getValue: () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return [formatDateToString(start), formatDateToString(end)];
      },
    },
    {
      label: 'Mes anterior',
      getValue: () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0);
        return [formatDateToString(start), formatDateToString(end)];
      },
    },
    {
      label: 'Este año',
      getValue: () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31);
        return [formatDateToString(start), formatDateToString(end)];
      },
    },
    {
      label: 'Año anterior',
      getValue: () => {
        const now = new Date();
        const start = new Date(now.getFullYear() - 1, 0, 1);
        const end = new Date(now.getFullYear() - 1, 11, 31);
        return [formatDateToString(start), formatDateToString(end)];
      },
    },
  ];

  /**
   * Handle preset selection
   */
  const handlePresetSelect = (preset) => {
    const [start, end] = preset.getValue();
    onFromDateChange(start);
    onToDateChange(end);
    setModalVisible(false);
    setCustomMode(false);
  };

  /**
   * Open custom mode
   */
  const handleCustomSelect = () => {
    setCustomMode(true);
    setTempStartDate(parseDate(fromDate));
    setTempEndDate(parseDate(toDate));
  };

  /**
   * Handle start date change
   */
  const onStartDateChange = (event, selectedDate) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setTempStartDate(selectedDate);
    }
  };

  /**
   * Handle end date change
   */
  const onEndDateChange = (event, selectedDate) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setTempEndDate(selectedDate);
    }
  };

  /**
   * Apply custom dates
   */
  const applyCustomDates = () => {
    onFromDateChange(formatDateToString(tempStartDate));
    onToDateChange(formatDateToString(tempEndDate));
    setModalVisible(false);
    setCustomMode(false);
  };

  /**
   * Cancel custom selection
   */
  const cancelCustomDates = () => {
    setCustomMode(false);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.icon }]}>Fecha</Text>

      {/* Trigger button */}
      <TouchableOpacity
        style={[styles.button, { borderColor: theme.icon }]}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="calendar-outline" size={20} color={theme.icon} />
        <Text style={[styles.buttonText, { color: theme.text }]}>
          {getDisplayText()}
        </Text>
        <Ionicons name="chevron-down" size={20} color={theme.icon} />
      </TouchableOpacity>

      {/* Modal with presets */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          <View
            style={[styles.modalContent, { backgroundColor: theme.background }]}
            onStartShouldSetResponder={() => true}
          >
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Seleccionar rango de fechas
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.icon} />
              </TouchableOpacity>
            </View>

            {/* Presets or Custom Date Picker */}
            {!customMode ? (
              <View style={styles.presetsList}>
                {presets.map((preset, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.presetItem,
                      { borderBottomColor: theme.icon + '20' },
                    ]}
                    onPress={() => handlePresetSelect(preset)}
                  >
                    <Text style={[styles.presetLabel, { color: theme.text }]}>
                      {preset.label}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={theme.icon}
                    />
                  </TouchableOpacity>
                ))}

                {/* Custom option */}
                <TouchableOpacity
                  style={[styles.presetItem, { borderBottomWidth: 0 }]}
                  onPress={handleCustomSelect}
                >
                  <Text style={[styles.presetLabel, { color: theme.tint }]}>
                    Personalizado
                  </Text>
                  <Ionicons
                    name="calendar-outline"
                    size={20}
                    color={theme.tint}
                  />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.customDateContainer}>
                {/* Start Date */}
                <View style={styles.dateSection}>
                  <Text style={[styles.dateLabel, { color: theme.icon }]}>
                    Fecha de inicio
                  </Text>
                  <TouchableOpacity
                    style={[styles.dateButton, { borderColor: theme.icon }]}
                    onPress={() => setShowStartPicker(true)}
                  >
                    <Text style={[styles.dateButtonText, { color: theme.text }]}>
                      {formatDate(formatDateToString(tempStartDate))}
                    </Text>
                    <Ionicons name="calendar-outline" size={20} color={theme.icon} />
                  </TouchableOpacity>
                </View>

                {/* End Date */}
                <View style={styles.dateSection}>
                  <Text style={[styles.dateLabel, { color: theme.icon }]}>
                    Fecha de fin
                  </Text>
                  <TouchableOpacity
                    style={[styles.dateButton, { borderColor: theme.icon }]}
                    onPress={() => setShowEndPicker(true)}
                  >
                    <Text style={[styles.dateButtonText, { color: theme.text }]}>
                      {formatDate(formatDateToString(tempEndDate))}
                    </Text>
                    <Ionicons name="calendar-outline" size={20} color={theme.icon} />
                  </TouchableOpacity>
                </View>

                {/* Action Buttons */}
                <View style={styles.customActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.cancelButton]}
                    onPress={cancelCustomDates}
                  >
                    <Text style={styles.cancelButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      styles.applyButton,
                      { backgroundColor: theme.tint },
                    ]}
                    onPress={applyCustomDates}
                  >
                    <Text style={styles.applyButtonText}>Aplicar</Text>
                  </TouchableOpacity>
                </View>

                {/* Date Pickers */}
                {showStartPicker && (
                  <DateTimePicker
                    value={tempStartDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onStartDateChange}
                  />
                )}
                {showEndPicker && (
                  <DateTimePicker
                    value={tempEndDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onEndDateChange}
                    minimumDate={tempStartDate}
                  />
                )}
              </View>
            )}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 240,
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  buttonText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    maxWidth: 400,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  presetsList: {
    padding: 8,
  },
  presetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  presetLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  customDateContainer: {
    padding: 20,
  },
  dateSection: {
    marginBottom: 20,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  dateButtonText: {
    fontSize: 16,
  },
  customActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  applyButton: {
    // backgroundColor set dynamically
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
