import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TouchableOpacity, View, Image, Alert } from "react-native";
import * as ImagePickerLib from "expo-image-picker";
import { styles } from "@/components/styles/products/image-picker.styles";

export function ImagePicker({ label, value, onChange, theme }) {
  const [localImage, setLocalImage] = useState(value);

  const pickImage = async () => {
    const permissionResult = await ImagePickerLib.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert("Permiso requerido", "Se necesita acceso a la galería de imágenes");
      return;
    }

    const result = await ImagePickerLib.launchImageLibraryAsync({
      mediaTypes: ImagePickerLib.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setLocalImage(result.assets[0].uri);
      onChange(result.assets[0]);
    }
  };

  const removeImage = () => {
    setLocalImage(null);
    onChange(null);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>

      {localImage ? (
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: localImage }} style={styles.imagePreview} />
          <View style={styles.imageActions}>
            <TouchableOpacity
              style={[styles.changeButton, { backgroundColor: theme.background }]}
              onPress={pickImage}
              activeOpacity={0.7}
            >
              <Feather name="edit-2" size={16} color={theme.text} />
              <Text style={[styles.changeButtonText, { color: theme.text }]}>
                Cambiar
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.removeButton}
              onPress={removeImage}
              activeOpacity={0.7}
            >
              <Feather name="trash-2" size={16} color="#EF4444" />
              <Text style={styles.removeButtonText}>Eliminar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={[
            styles.uploadButton,
            { borderColor: theme.border, backgroundColor: theme.background },
          ]}
          onPress={pickImage}
          activeOpacity={0.7}
        >
          <Feather name="upload" size={24} color={theme} />
          <Text style={[styles.uploadText, { color: theme.icon }]}>
            Examinar...
          </Text>
          <Text style={[styles.uploadSubtext, { color: theme.icon }]}>
            No se ha seleccionado archivo
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}