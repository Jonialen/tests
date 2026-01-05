import { Text, TextInput, View } from "react-native";
import { styles } from "@/components/styles/products/filter-field.styles";

export function FilterField({
  label,
  value,
  onChangeText,
  placeholder = "",
  keyboardType = "default",
  theme,
}) {
  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.background,
            borderColor: theme.border,
            color: theme.text,
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={theme.icon}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
      />
    </View>
  );
}