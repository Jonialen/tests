import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";

/**
 * DateRangePicker Component
 * Componente para seleccionar un rango de fechas con presets comunes
 *
 * @param {Object} props
 * @param {Date} props.startDate - Fecha de inicio seleccionada
 * @param {Date} props.endDate - Fecha de fin seleccionada
 * @param {Function} props.onDateChange - Callback cuando cambia el rango: (startDate, endDate) => void
 */
export function DateRangePicker({ startDate, endDate, onDateChange }) {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  const [modalVisible, setModalVisible] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(startDate || new Date());
  const [tempEndDate, setTempEndDate] = useState(endDate || new Date());

  // Sincronizar el estado interno cuando cambian las props (ej. al limpiar filtros)
  useEffect(() => {
    if (startDate) {
      setTempStartDate(startDate);
    }
    if (endDate) {
      setTempEndDate(endDate);
    }
  }, [startDate, endDate]);

  /**
   * Formatear fecha para mostrar
   */
  const formatDate = (date) => {
    if (!date) return "";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  /**
   * Obtener texto a mostrar en el picker
   */
  const getDisplayText = () => {
    if (!startDate || !endDate) return "Seleccionar rango de fechas";
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  };

  /**
   * Presets de rangos de fechas
   */
  const presets = [
    {
      label: "Hoy",
      getValue: () => {
        const today = new Date();
        return [today, today];
      },
    },
    {
      label: "Este mes",
      getValue: () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return [start, end];
      },
    },
    {
      label: "Mes anterior",
      getValue: () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0);
        return [start, end];
      },
    },
    {
      label: "Este año",
      getValue: () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31);
        return [start, end];
      },
    },
    {
      label: "Año anterior",
      getValue: () => {
        const now = new Date();
        const start = new Date(now.getFullYear() - 1, 0, 1);
        const end = new Date(now.getFullYear() - 1, 11, 31);
        return [start, end];
      },
    },
  ];

  /**
   * Manejar selección de preset
   */
  const handlePresetSelect = (preset) => {
    const [start, end] = preset.getValue();
    onDateChange(start, end);
    setModalVisible(false);
    setCustomMode(false);
  };

  /**
   * Abrir modo personalizado
   */
  const handleCustomSelect = () => {
    setCustomMode(true);
    setTempStartDate(startDate || new Date());
    setTempEndDate(endDate || new Date());
  };

  /**
   * Manejar cambio de fecha de inicio
   */
  const onStartDateChange = (event, selectedDate) => {
    setShowStartPicker(Platform.OS === "ios");
    if (selectedDate) {
      setTempStartDate(selectedDate);
    }
  };

  /**
   * Manejar cambio de fecha de fin
   */
  const onEndDateChange = (event, selectedDate) => {
    setShowEndPicker(Platform.OS === "ios");
    if (selectedDate) {
      setTempEndDate(selectedDate);
    }
  };

  /**
   * Aplicar fechas personalizadas
   */
  const applyCustomDates = () => {
    onDateChange(tempStartDate, tempEndDate);
    setModalVisible(false);
    setCustomMode(false);
  };

  /**
   * Cancelar selección personalizada
   */
  const cancelCustomDates = () => {
    setCustomMode(false);
  };

  return (
    <View style={styles.container}>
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

            {/* Presets o Custom Date Picker */}
            {!customMode ? (
              <View style={styles.presetsList}>
                {presets.map((preset, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.presetItem,
                      { borderBottomColor: theme.icon + "20" },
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
                  <Text
                    style={[
                      styles.presetLabel,
                      { color: Colors.palette.primary },
                    ]}
                  >
                    Personalizado
                  </Text>
                  <Ionicons
                    name="calendar-outline"
                    size={20}
                    color={Colors.palette.primary}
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
                    <Text
                      style={[styles.dateButtonText, { color: theme.text }]}
                    >
                      {formatDate(tempStartDate)}
                    </Text>
                    <Ionicons
                      name="calendar-outline"
                      size={20}
                      color={theme.icon}
                    />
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
                    <Text
                      style={[styles.dateButtonText, { color: theme.text }]}
                    >
                      {formatDate(tempEndDate)}
                    </Text>
                    <Ionicons
                      name="calendar-outline"
                      size={20}
                      color={theme.icon}
                    />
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
                      { backgroundColor: Colors.palette.primary },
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
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={onStartDateChange}
                  />
                )}
                {showEndPicker && (
                  <DateTimePicker
                    value={tempEndDate}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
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
    minWidth: 240,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "transparent",
  },
  buttonText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "80%",
    maxWidth: 400,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  presetsList: {
    padding: 8,
  },
  presetItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
  },
  presetLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  customDateContainer: {
    padding: 20,
  },
  dateSection: {
    marginBottom: 20,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 8,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  dateButtonText: {
    fontSize: 16,
  },
  customActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F3F4F6",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
  },
  applyButton: {
    // backgroundColor set dynamically
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
