// components/products/detail/QuantityControls.jsx
import { Feather } from "@expo/vector-icons";
import React, { useCallback } from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";

/**
 * Controles reutilizables para manejar cantidad
 * 
 * @param {Object} props
 * @param {number} props.value - Valor actual
 * @param {Function} props.onChange - Callback cuando cambia el valor
 * @param {Object} props.theme - Tema de la app
 * @param {string} props.size - "small" | "medium" (default: "medium")
 * @param {number} props.min - Valor mínimo (default: 1)
 * @param {boolean} props.editable - Si el input es editable (default: false)
 */
const QuantityControlsComponent = ({
  value,
  onChange,
  theme,
  size = "medium",
  min = 1,
  editable = false,
}) => {
  const handleIncrement = useCallback(() => {
    onChange(value + 1);
  }, [value, onChange]);

  const handleDecrement = useCallback(() => {
    if (value > min) {
      onChange(value - 1);
    }
  }, [value, min, onChange]);

  const handleTextChange = useCallback((text) => {
    const numValue = parseInt(text) || min;
    onChange(Math.max(min, numValue));
  }, [min, onChange]);

  const isSmall = size === "small";
  const buttonSize = isSmall ? 32 : 40;
  const inputWidth = isSmall ? 50 : 44;
  const iconSize = isSmall ? 14 : 16;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          {
            width: buttonSize,
            height: buttonSize,
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
        onPress={handleDecrement}
        activeOpacity={0.7}
      >
        <Feather name="minus" size={iconSize} color={theme.text} />
      </TouchableOpacity>

      <TextInput
        style={[
          styles.input,
          {
            width: inputWidth,
            height: buttonSize,
            backgroundColor: theme.card,
            borderColor: theme.border,
            color: theme.text,
          },
        ]}
        value={String(value)}
        onChangeText={handleTextChange}
        keyboardType="number-pad"
        maxLength={3}
        editable={editable}
      />

      <TouchableOpacity
        style={[
          styles.button,
          {
            width: buttonSize,
            height: buttonSize,
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
        onPress={handleIncrement}
        activeOpacity={0.7}
      >
        <Feather name="plus" size={iconSize} color={theme.text} />
      </TouchableOpacity>
    </View>
  );
};

export const QuantityControls = React.memo(QuantityControlsComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  button: {
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    paddingVertical: 0,
  },
});