import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

/**
 * SideModal: A reusable right-side modal panel for forms and custom content.
 * @param {boolean} visible - Whether the modal is open.
 * @param {function} onClose - Function to close the modal.
 * @param {string} title - Title for the modal header.
 * @param {React.ReactNode} children - Content to render inside the modal.
 * @param {object} theme - Theme object for colors.
 */
export function SideModal({ visible, onClose, title, children, theme }) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.sidePanel, { backgroundColor: theme?.background }]}> 
          <ScrollView contentContainerStyle={styles.panelContent} showsVerticalScrollIndicator={false}>
            <View style={styles.panelHeader}>
              <Text style={[styles.panelTitle, { color: theme?.text }]}>{title}</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={[styles.closeLabel, { color: theme?.icon }]}>Cerrar</Text>
              </TouchableOpacity>
            </View>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000055',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  sidePanel: {
    width: '85%',
    maxWidth: 520,
    paddingTop: 32,
    paddingHorizontal: 24,
    paddingBottom: 40,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
  },
  panelContent: {
    gap: 16,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  panelTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  closeLabel: {
    fontWeight: '600',
  },
});
