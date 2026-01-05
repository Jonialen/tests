import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    flexWrap: "wrap",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  navButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  pageNumbers: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pageButton: {
    minWidth: 38,
    height: 38,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  pageButtonActive: {
    shadowColor: "#FF6B6B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  pageButtonText: {
    fontSize: 14,
    letterSpacing: 0.2,
  },
  ellipsis: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  ellipsisText: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 2,
  },
  disabled: {
    opacity: 0.4,
  },
  infoContainer: {
    paddingHorizontal: 8,
  },
  infoText: {
    fontSize: 13,
    fontWeight: "500",
  },
  infoBold: {
    fontWeight: "700",
  },
});
