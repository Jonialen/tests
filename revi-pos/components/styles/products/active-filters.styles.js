import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "rgba(100, 100, 100, 0.05)",
    borderRadius: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  clearAll: {
    paddingHorizontal: 8,
  },
  clearAllText: {
    fontSize: 13,
    fontWeight: "500",
    textDecorationLine: "underline",
  },
});