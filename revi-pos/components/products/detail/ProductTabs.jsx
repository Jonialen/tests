// components/products/detail/ProductTabs.jsx
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { AddonsTab } from "./AddonsTab";
import { ImagesTab } from "./ImagesTab";
import { InformationTab } from "./InformationTab";
import { MandatoryAddonsTab } from "./MandatoryAddonsTab";
import { RecipesTab } from "./RecipesTab";

const TABS = [
  { id: "info", label: "Info", icon: "info" },
  { id: "images", label: "Imágenes", icon: "image" },
  { id: "mandatory", label: "Obligatorios", icon: "grid" },
  { id: "addons", label: "Complementos", icon: "package" },
  { id: "recipes", label: "Recetas", icon: "file-text" },
];

export function ProductTabs({ product, theme, onRefresh }) {
  const [activeTab, setActiveTab] = useState("info");

  const renderTabContent = () => {
    switch (activeTab) {
      case "info":
        return <InformationTab product={product} theme={theme} />;
      case "images":
        return <ImagesTab product={product} theme={theme} />;
      case "mandatory":
        return (
          <MandatoryAddonsTab
            product={product}
            theme={theme}
            onRefresh={onRefresh}
          />
        );
      case "addons":
        return (
          <AddonsTab
            product={product}
            theme={theme}
            onRefresh={onRefresh}
          />
        );
      case "recipes":
        return (
          <RecipesTab
            product={product}
            theme={theme}
            onRefresh={onRefresh}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { backgroundColor: theme.card }]}>
        {/* Tab Headers */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.tabHeader, { borderBottomColor: theme.border }]}
          contentContainerStyle={styles.tabHeaderContent}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.tab,
                  isActive && styles.tabActive,
                  isActive && { borderBottomColor: "#FF6B6B" },
                ]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.7}
              >
                <Feather
                  name={tab.icon}
                  size={16}
                  color={isActive ? "#FF6B6B" : theme.icon}
                />
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: isActive ? "#FF6B6B" : theme.icon,
                      fontWeight: isActive ? "600" : "500",
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Tab Content - Now Scrollable */}
        <ScrollView
          style={styles.tabContent}
          contentContainerStyle={styles.tabContentContainer}
          showsVerticalScrollIndicator={false}
        >
          {renderTabContent()}
        </ScrollView>
      </View>
    </View>
  );
}

// components/products/detail/ProductTabs.jsx
const styles = StyleSheet.create({
  wrapper: {
    // Removido flex: 1
  },
  container: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    maxHeight: 500, // Altura máxima del contenedor
  },
  tabHeader: {
    // borderBottomWidth: 1,
  },
  tabHeaderContent: {
    paddingTop: 5,
    paddingHorizontal: 16,
    gap: 4,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 12, // Agregado padding vertical
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 13,
  },
  tabContent: {
    maxHeight: 450, // Altura máxima del área de contenido
  },
  tabContentContainer: {
    padding: 16,
  },
});