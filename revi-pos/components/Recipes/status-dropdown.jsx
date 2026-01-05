import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

/**
 * Simple Status Dropdown Component
 * A simple dropdown for selecting recipe status
 */
export function StatusDropdown({ value, onChange, options, theme, label }) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value);

  const handleSelect = (option) => {
    onChange(option.value);
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange(null);
    setIsOpen(false);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.icon }]}>{label}</Text>
      <View style={styles.dropdownWrapper}>
        <TouchableOpacity
          style={[
            styles.button,
            { borderColor: theme.border, backgroundColor: theme.card },
          ]}
          onPress={() => setIsOpen(!isOpen)}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.buttonText,
              { color: selectedOption ? theme.text : `${theme.icon}88` },
            ]}
          >
            {selectedOption ? selectedOption.label : 'Seleccionar...'}
          </Text>
          <Feather
            name={isOpen ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={theme.icon}
          />
        </TouchableOpacity>

        {isOpen && (
          <View
            style={[
              styles.dropdown,
              { backgroundColor: theme.background, borderColor: theme.border },
            ]}
          >
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.option,
                  value === option.value && { backgroundColor: `${theme.tint}15` },
                ]}
                onPress={() => handleSelect(option)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: value === option.value ? theme.tint : theme.text },
                  ]}
                >
                  {option.label}
                </Text>
                {value === option.value && (
                  <Feather name="check" size={16} color={theme.tint} />
                )}
              </TouchableOpacity>
            ))}

            {value !== null && (
              <TouchableOpacity
                style={[
                  styles.clearOption,
                  { borderTopColor: theme.border },
                ]}
                onPress={handleClear}
                activeOpacity={0.7}
              >
                <Feather name="x" size={16} color={theme.icon} />
                <Text style={[styles.clearText, { color: theme.icon }]}>
                  Limpiar
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 200,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  dropdownWrapper: {
    position: 'relative',
    zIndex: 10,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  buttonText: {
    fontSize: 14,
    flex: 1,
  },
  dropdown: {
    position: 'absolute',
    top: 52,
    left: 0,
    right: 0,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    paddingVertical: 8,
    borderWidth: 1,
    zIndex: 1000,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  clearOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    marginTop: 4,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
