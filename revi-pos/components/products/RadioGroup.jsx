import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "@/components/styles/products/radio-group.styles";

export function RadioGroup({ label, options, value, onChange, theme, required }) {
  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>
        {label} {required && <Text style={styles.required}>*</Text>}
      </Text>
      <View style={styles.optionsContainer}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.value}
            onPress={() => onChange(option.value)}
            style={styles.option}
            activeOpacity={0.7}
          >
            <View
              style={[
                styles.radioCircle,
                { borderColor: theme.border },
                value === option.value && {
                  borderColor: "#FF6B6B",
                },
              ]}
            >
              {value === option.value && (
                <View style={[styles.radioInner, { backgroundColor: "#FF6B6B" }]} />
              )}
            </View>
            <Text style={[styles.optionLabel, { color: theme.text }]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}