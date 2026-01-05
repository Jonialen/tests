import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  viewButton: {
    backgroundColor: "#EEF2FF",
  },
  editButton: {
    backgroundColor: "#D1FAE5",
  },
  deleteButton: {
    backgroundColor: "#FEE2E2",
  },
});