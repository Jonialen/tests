import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },

  breadcrumbContainer: {
    paddingVertical: 12,
  },
  breadcrumb: {
    fontSize: 14,
    fontWeight: "400",
  },
  breadcrumbActive: {
    fontWeight: "500",
  },

  card: {
    flex: 1,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 12,
  },

  title: {
    fontSize: 20,
    fontWeight: "600",
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },

  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: "transparent",
  },

  actionButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },

  createButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#FF6B6B",
  },

  createText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFF",
  },

  tableScroll: {
    flex: 1,
    marginBottom: 16,
  },

  loader: {
    paddingVertical: 60,
    alignItems: "center",
  },

  cellText: {
    fontSize: 14,
    fontWeight: "500",
  },

  statusBadge: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: "flex-start",
  },

  statusText: {
    fontSize: 13,
    fontWeight: "600",
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 16,
    borderTopWidth: 1,
  },

  footerText: {
    fontSize: 13,
    fontWeight: "500",
  },
});