import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";

import { Colors } from "@/constants/theme";

/**
 * Simple reusable table that renders headers and rows based on props.
 * @param {Object[]} columns - Array of column definitions { key, label, flex?, render? }
 * @param {Object[]} data - Array of objects representing each row.
 * @param {string} emptyMessage - Message displayed when there is no data.
 * @param {(row: Object) => void} onRowPress - Callback when a data row is pressed.
 * @param {boolean} scrollEnabled - Whether the table body can scroll.
 * @param {number} maxHeight - Optional max height when scroll is enabled.
 */
export function DataTable({
  columns = [],
  data = [],
  emptyMessage = "Sin registros disponibles",
  onRowPress,
  scrollEnabled = false,
  maxHeight,
}) {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  if (!columns.length) {
    return null;
  }

  const isDark = colorScheme === "dark";
  const borderColor = theme.border;
  const textColor = theme.text;
  const subtleText = theme.icon;
  const dividerColor = isDark ? "rgba(255, 255, 255, 0.1)" : theme.border;
  const tableBackground = theme.card;
  const headerBg = isDark ? "rgba(255, 255, 255, 0.05)" : "#f0f1f3ff";
  const rowBackground = theme.card;
  const tableBackgroundStyle = {
    borderColor,
    backgroundColor: tableBackground,
  };

  const renderHeader = () => (
    <View
      style={[
        styles.row,
        styles.headerCard,
        {
          borderColor,
          backgroundColor: headerBg,
        },
      ]}
    >
      {columns.map((column) => (
        <View
          key={column.key}
          style={[styles.cell, { flex: column.flex ?? 1 }]}
        >
          <Text
            style={[styles.headerLabel, { color: subtleText }]}
            numberOfLines={1}
          >
            {column.label}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderRow = ({ item, index }) => {
    const rowId = item.id ?? index;
    const rowColor = rowBackground;
    const isFirstRow = index === 0;
    const isLastRow = index === data.length - 1;
    return (
      <TouchableOpacity
        activeOpacity={onRowPress ? 0.9 : 1}
        onPress={() => onRowPress?.(item)}
        disabled={!onRowPress}
        style={[
          styles.row,
          styles.itemRow,
          {
            backgroundColor: rowColor,
            borderTopColor: dividerColor,
            borderTopWidth: isFirstRow ? 0 : StyleSheet.hairlineWidth,
            borderBottomWidth: isLastRow ? 0 : StyleSheet.hairlineWidth,
            borderBottomColor: dividerColor,
            borderBottomLeftRadius: isLastRow ? 25 : 0,
            borderBottomRightRadius: isLastRow ? 25 : 0,
          },
        ]}
      >
        {columns.map((column) => (
          <View
            key={`${rowId}-${column.key}`}
            style={[styles.cell, { flex: column.flex ?? 1 }]}
          >
            {column.render ? (
              column.render(item, index)
            ) : (
              <Text
                style={[styles.cellText, { color: textColor }]}
                numberOfLines={1}
              >
                {item[column.key] ?? "—"}
              </Text>
            )}
          </View>
        ))}
      </TouchableOpacity>
    );
  };

  const renderDivider = () => (
    <View style={[styles.rowDivider, { backgroundColor: dividerColor }]} />
  );

  return (
    <View style={[styles.tableWrapper, tableBackgroundStyle]}>
      <View style={styles.tableHeader}>{renderHeader()}</View>
      {data.length ? (
        <FlatList
          data={data}
          renderItem={renderRow}
          keyExtractor={(item, idx) => `${item.id ?? idx}`}
          scrollEnabled={scrollEnabled}
          style={scrollEnabled && maxHeight ? { maxHeight } : undefined}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: subtleText }]}>
            {emptyMessage}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tableWrapper: {
    borderWidth: 0,
    borderRadius: 10,
    padding: 0,
  },
  tableHeader: {
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  headerCard: {
    borderTopLeftRadius: 11,
    borderTopRightRadius: 11,
    shadowColor: "#1B2559",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  itemRow: {
    borderWidth: 0,
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    width: "100%",
  },
  cell: {
    paddingRight: 12,
  },
  headerLabel: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cellText: {
    fontSize: 16,
    fontWeight: "500",
  },
  listContent: {
    paddingTop: 0,
    paddingBottom: 4,
  },
  emptyState: {
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  emptyText: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "500",
  },
});
