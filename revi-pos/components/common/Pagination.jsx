import { styles } from "@/components/styles/common/pagination-styles";
import { Feather } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

export function Pagination({
  page,
  totalPages,
  onPageChange,
  theme,
}) {
  const isFirstPage = page === 1;
  const isLastPage = page === totalPages;

  return (
    <View style={styles.container}>
      {/* Controles */}
      <View style={styles.controls}>
        {/* Página anterior */}
        <TouchableOpacity
          disabled={isFirstPage}
          style={[
            styles.navButton,
            isFirstPage && styles.disabled,
            {
              borderColor: theme.border,
              backgroundColor: theme.background,
            },
          ]}
          onPress={() => onPageChange(page - 1)}
          activeOpacity={0.6}
        >
          <Feather
            name="chevron-left"
            size={20}
            color={isFirstPage ? theme.icon : "#FF6B6B"}
          />
        </TouchableOpacity>

        {/* Página siguiente */}
        <TouchableOpacity
          disabled={isLastPage}
          style={[
            styles.navButton,
            isLastPage && styles.disabled,
            {
              borderColor: theme.border,
              backgroundColor: theme.background,
            },
          ]}
          onPress={() => onPageChange(page + 1)}
          activeOpacity={0.6}
        >
          <Feather
            name="chevron-right"
            size={20}
            color={isLastPage ? theme.icon : "#FF6B6B"}
          />
        </TouchableOpacity>
      </View>

      {/* Información */}
      <View style={styles.infoContainer}>
        <Text style={[styles.infoText, { color: theme.icon }]}>
          Página <Text style={styles.infoBold}>{page}</Text> de{" "}
          <Text style={styles.infoBold}>{totalPages}</Text>
        </Text>
      </View>
    </View>
  );
}
