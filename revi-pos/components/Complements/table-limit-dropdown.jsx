import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

/**
 * Componente TableLimitDropdown
 * Permite seleccionar el límite de filas a mostrar por página en una tabla
 */
export function TableLimitDropdown({ value, onChange, theme }) {
  const [isOpen, setIsOpen] = useState(false);
  const perPageOptions = [10, 25, 50, 100];

  const handleSelect = (option) => {
    onChange(option);
    setIsOpen(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          { borderColor: theme.border, backgroundColor: theme.card },
        ]}
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.8}
      >
        <Text style={[styles.buttonText, { color: theme.text }]}>{value}</Text>
        <Feather
          name={isOpen ? "chevron-up" : "chevron-down"}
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
          {perPageOptions.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.option,
                value === option && { backgroundColor: `${theme.tint}15` },
              ]}
              onPress={() => handleSelect(option)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionText,
                  { color: value === option ? theme.tint : theme.text },
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    zIndex: 10,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: 80,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  dropdown: {
    position: "absolute",
    top: 48,
    right: 0,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    minWidth: 120,
    paddingVertical: 8,
    borderWidth: 1,
  },
  option: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  optionText: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
});
