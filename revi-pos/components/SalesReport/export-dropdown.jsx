import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

/**
 * Export Dropdown Component
 * Provides options to export data as Excel or PDF
 */
export function ExportDropdown({ onExportExcel, onExportPDF, theme, isExporting }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleExportExcel = async () => {
    setIsOpen(false);
    await onExportExcel();
  };

  const handleExportPDF = async () => {
    setIsOpen(false);
    await onExportPDF();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, { borderColor: theme.icon, backgroundColor: theme.card }]}
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.8}
        disabled={isExporting}
      >
        <Feather name="download" size={16} color={theme.text} />
        <Text style={[styles.buttonText, { color: theme.text }]}>Exportar</Text>
        <Feather
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={theme.icon}
        />
      </TouchableOpacity>

      {isOpen && (
        <View style={[styles.dropdown, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <TouchableOpacity
            style={styles.option}
            onPress={handleExportExcel}
            activeOpacity={0.7}
            disabled={isExporting}
          >
            <Feather name="file" size={16} color="#10B981" />
            <Text style={[styles.optionText, { color: theme.text }]}>Excel</Text>
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: `${theme.icon}20` }]} />

          <TouchableOpacity
            style={styles.option}
            onPress={handleExportPDF}
            activeOpacity={0.7}
            disabled={isExporting}
          >
            <Feather name="file-text" size={16} color="#EF4444" />
            <Text style={[styles.optionText, { color: theme.text }]}>PDF</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 10,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dropdown: {
    position: 'absolute',
    top: 48,
    right: 0,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    minWidth: 160,
    paddingVertical: 8,
    borderWidth: 1,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
});
