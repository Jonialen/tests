import { ProtectedAction } from "@/components/protected-action";
import { styles } from "@/components/styles/products/product-row.styles";
import { Feather } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";

export function ProductRow({ product, theme, onView, onEdit, onDelete }) {
  return (
    <View style={styles.row}>
      <ProtectedAction permission={["items_edit", "/items/edit"]}>
        <TouchableOpacity
          onPress={onEdit}
          style={[styles.iconButton, styles.editButton]}
          activeOpacity={0.7}
        >
          <Feather name="edit-2" size={16} color="#10B981" />
        </TouchableOpacity>
      </ProtectedAction>

      <ProtectedAction permission={["items_delete", "/items/delete"]}>
        <TouchableOpacity
          onPress={onDelete}
          style={[styles.iconButton, styles.deleteButton]}
          activeOpacity={0.7}
        >
          <Feather name="trash-2" size={16} color="#EF4444" />
        </TouchableOpacity>
      </ProtectedAction>
    </View>
  );
}