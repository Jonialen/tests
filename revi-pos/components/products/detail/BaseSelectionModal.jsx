// components/products/detail/BaseSelectionModal.jsx (OPTIMIZADO)
import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function BaseSelectionModal({
  visible,
  onClose,
  title,
  theme,
  onSuccess,
  loadItems,
  onSave,
  selectionMode = "multiple",
  hasQuantity = false,
  renderItem,
  hasSearch = false,
  filterItem,
  emptyMessage = "No hay elementos disponibles",
  saveButtonText = "Agregar",
}) {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      loadData();
    }
  }, [visible]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const data = await loadItems();
      setItems(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading items:", error);
      Alert.alert("Error", "No se pudieron cargar los elementos");
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectItem = useCallback((itemId) => {
    if (selectionMode === "single") {
      setSelectedItems((prev) => {
        const isSelected = prev.some((i) => i.id === itemId);
        if (isSelected) {
          return [];
        } else {
          return [{ id: itemId, quantity: 1 }];
        }
      });
    } else {
      setSelectedItems((prev) => {
        const exists = prev.find((i) => i.id === itemId);
        if (exists) {
          return prev.filter((i) => i.id !== itemId);
        } else {
          return [...prev, { id: itemId, quantity: 1 }];
        }
      });
    }
  }, [selectionMode]);

  const updateQuantity = useCallback((itemId, quantity) => {
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.max(1, parseInt(quantity) || 1) }
          : item
      )
    );
  }, []);

  // Crear un mapa para búsquedas O(1)
  const selectedItemsMap = useMemo(() => {
    const map = new Map();
    selectedItems.forEach(item => {
      map.set(item.id, item);
    });
    return map;
  }, [selectedItems]);

  const isSelected = useCallback((itemId) => {
    return selectedItemsMap.has(itemId);
  }, [selectedItemsMap]);

  const getQuantity = useCallback((itemId) => {
    return selectedItemsMap.get(itemId)?.quantity || 1;
  }, [selectedItemsMap]);

  const handleSave = async () => {
    if (selectedItems.length === 0) {
      Alert.alert("Error", "Por favor selecciona al menos un elemento");
      return;
    }

    try {
      setIsSaving(true);
      await onSave(selectedItems);
      setSelectedItems([]);
      setSearchText("");
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("Error saving:", error);
      Alert.alert("Error", error.message || "No se pudo guardar");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (isSaving) return;
    setSelectedItems([]);
    setSearchText("");
    onClose();
  };

  // Filtrar items con useMemo
  const filteredItems = useMemo(() => {
    if (!hasSearch || !searchText) return items;
    return items.filter((item) => filterItem(item, searchText));
  }, [items, searchText, hasSearch, filterItem]);

  // Render item para FlatList
  const renderFlatListItem = useCallback(({ item }) => {
    const selected = isSelected(item.id);
    const qty = hasQuantity ? getQuantity(item.id) : undefined;
    
    return (
      <MemoizedItem
        key={item.id}
        item={item}
        isSelected={selected}
        onSelect={handleSelectItem}
        quantity={qty}
        onUpdateQuantity={hasQuantity ? updateQuantity : undefined}
        theme={theme}
        renderItem={renderItem}
      />
    );
  }, [isSelected, getQuantity, hasQuantity, handleSelectItem, updateQuantity, theme, renderItem]);

  const keyExtractor = useCallback((item) => String(item.id), []);

  const ListEmptyComponent = useMemo(() => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#FF6B6B" size="large" />
          <Text style={[styles.loadingText, { color: theme.icon }]}>
            Cargando...
          </Text>
        </View>
      );
    }

    if (items.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Feather name="inbox" size={48} color={theme.icon} />
          <Text style={[styles.emptyText, { color: theme.icon }]}>
            {emptyMessage}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <Feather name="search" size={48} color={theme.icon} />
        <Text style={[styles.emptyText, { color: theme.icon }]}>
          No se encontraron resultados
        </Text>
      </View>
    );
  }, [isLoading, items.length, theme.icon, emptyMessage]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
          {/* Header */}
          <View
            style={[styles.modalHeader, { borderBottomColor: theme.border }]}
          >
            <View style={styles.headerContent}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {title}
              </Text>
              {selectedItems.length > 0 && (
                <View style={styles.selectedBadge}>
                  <Text style={styles.selectedBadgeText}>
                    {selectedItems.length}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              onPress={handleClose}
              disabled={isSaving}
              style={styles.closeButton}
            >
              <Feather name="x" size={24} color={theme.icon} />
            </TouchableOpacity>
          </View>

          {/* Search */}
          {hasSearch && !isLoading && items.length > 0 && (
            <View style={styles.searchContainer}>
              <View
                style={[
                  styles.searchInputContainer,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Feather name="search" size={18} color={theme.icon} />
                <TextInput
                  style={[styles.searchInput, { color: theme.text }]}
                  placeholder="Buscar..."
                  placeholderTextColor={theme.icon}
                  value={searchText}
                  onChangeText={setSearchText}
                />
                {searchText.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchText("")}>
                    <Feather name="x-circle" size={18} color={theme.icon} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Content con FlatList */}
          <FlatList
            data={isLoading || items.length === 0 ? [] : filteredItems}
            renderItem={renderFlatListItem}
            keyExtractor={keyExtractor}
            ListEmptyComponent={ListEmptyComponent}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={true}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          />

          {/* Footer */}
          {!isLoading && items.length > 0 && (
            <View
              style={[
                styles.modalFooter,
                {
                  borderTopColor: theme.border,
                  paddingBottom: Math.max(insets.bottom, 20),
                },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.button,
                  styles.cancelButton,
                  { backgroundColor: theme.background },
                ]}
                onPress={handleClose}
                disabled={isSaving}
              >
                <Text style={[styles.buttonText, { color: theme.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.button,
                  styles.saveButton,
                  (selectedItems.length === 0 || isSaving) &&
                    styles.buttonDisabled,
                ]}
                onPress={handleSave}
                disabled={selectedItems.length === 0 || isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <>
                    <Feather name="check" size={18} color="#FFF" />
                    <Text style={styles.saveButtonText}>
                      {saveButtonText}
                      {selectedItems.length > 0
                        ? ` (${selectedItems.length})`
                        : ""}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

// Componente memoizado para cada item
const MemoizedItem = React.memo(({ 
  item, 
  isSelected, 
  onSelect, 
  quantity, 
  onUpdateQuantity, 
  theme, 
  renderItem 
}) => {
  const handleSelect = useCallback(() => {
    onSelect(item.id);
  }, [onSelect, item.id]);

  const handleUpdateQuantity = useCallback((qty) => {
    if (onUpdateQuantity) {
      onUpdateQuantity(item.id, qty);
    }
  }, [onUpdateQuantity, item.id]);

  return (
    <View>
      {renderItem({
        item,
        isSelected,
        onSelect: handleSelect,
        quantity,
        onUpdateQuantity: handleUpdateQuantity,
        theme,
      })}
    </View>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.quantity === nextProps.quantity &&
    prevProps.item.id === nextProps.item.id
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center", // Centrado en lugar de bottom
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContent: {
    borderRadius: 16, // Más redondeado
    width: "100%",
    maxWidth: 500, // Ancho máximo
    maxHeight: "70%", // Más pequeño: 70% en lugar de 90%
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  selectedBadge: {
    backgroundColor: "#FF6B6B",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    minWidth: 24,
    alignItems: "center",
  },
  selectedBadgeText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
  closeButton: {
    padding: 4,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: "500",
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: "center",
    gap: 16,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: "500",
    textAlign: "center",
  },
  modalFooter: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 10,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  saveButton: {
    backgroundColor: "#FF6B6B",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  saveButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
});