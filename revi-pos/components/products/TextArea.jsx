import { Text, TextInput, View } from "react-native";
import { styles } from "@/components/styles/products/text-area.styles";

export function TextArea({
  label,
  value,
  onChangeText,
  placeholder = "",
  theme,
  maxLength,
  numberOfLines = 4,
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
        multiline
        numberOfLines={numberOfLines}
        textAlignVertical="top"
        maxLength={maxLength}
      />
      {maxLength && (
        <Text style={[styles.counter, { color: theme.icon }]}>
          {value.length} / {maxLength}
        </Text>
      )}
    </View>
  );
}