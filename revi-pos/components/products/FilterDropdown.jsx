import { styles } from "@/components/styles/products/filter-dropdown.styles";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export function FilterDropdown({
  label,
  value,
  onChange,
  options = [],
  placeholder = "--",
  theme,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder;

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>

      <TouchableOpacity
        style={[
          styles.selectButton,
          {
            borderColor: theme.border,
            backgroundColor: theme.background,
          },
        ]}
        onPress={() => setIsOpen(true)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.selectButtonText,
            { color: value ? theme.text : theme.icon },
          ]}
        >
          {displayText}
        </Text>
        <Feather name="chevron-down" size={16} color={theme.icon} />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setIsOpen(false)}>
          <View
            style={[
              styles.dropdownModal,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <View
              style={[
                styles.dropdownHeader,
                { borderBottomColor: theme.border },
              ]}
            >
              <Text style={[styles.dropdownTitle, { color: theme.text }]}>
                {label}
              </Text>
              <TouchableOpacity onPress={() => setIsOpen(false)}>
                <Feather name="x" size={20} color={theme.icon} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.optionsList}
              showsVerticalScrollIndicator={true}
            >
              {options.map((option, index) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionItem,
                    {
                      borderBottomColor: theme.border,
                      backgroundColor:
                        value === option.value
                          ? `${theme.tint}10`
                          : "transparent",
                    },
                    index === options.length - 1 && { borderBottomWidth: 0 },
                  ]}
                  onPress={() => handleSelect(option.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color:
                          value === option.value ? theme.tint : theme.text,
                        fontWeight: value === option.value ? "600" : "400",
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                  {value === option.value && (
                    <Feather name="check" size={18} color={theme.tint} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}