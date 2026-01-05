import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Colors } from "@/constants/theme";
import { useAuth } from "@/contexts/auth-context";
import { branchService } from "@/services/branch-service";

const formatBranchLabel = (branch) => {
  if (!branch) return "Sucursal";
  return branch.name
    ? `${branch.name} (#${branch.id ?? "N/D"})`
    : `Sucursal #${branch.id}`;
};

const extractBranchId = (payload) =>
  payload?.branch_id ?? payload?.data?.branch_id ?? payload?.branchId ?? null;
const normalizeBranchDetail = (payload) => payload?.data ?? payload ?? null;

export function BranchSelector({ theme }) {
  const {
    branchId,
    branchDetail,
    canChangeBranch,
    updateBranch,
    triggerGlobalRefresh,
  } = useAuth();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [branches, setBranches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [activeBranchDetail, setActiveBranchDetail] = useState(
    branchDetail ?? null
  );
  const [error, setError] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  const iconColor = theme?.tint ?? Colors.palette.primary;
  const borderColor = `${theme?.icon ?? "#000"}33`;

  useEffect(() => {
    if (branchDetail) {
      setActiveBranchDetail(branchDetail);
    }
  }, [branchDetail]);

  const fetchInitialData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const branchListPromise = canChangeBranch
        ? branchService.listBranches()
        : Promise.resolve([]);
      const [defaultAccess, branchesPayload] = await Promise.all([
        branchService.getDefaultAccess(),
        branchListPromise,
      ]);

      if (canChangeBranch) {
        setBranches(branchesPayload);
      }

      const fallbackBranchId = canChangeBranch
        ? branchesPayload?.[0]?.id
        : null;
      const currentBranchId =
        extractBranchId(defaultAccess) ?? branchId ?? fallbackBranchId ?? null;

      if (currentBranchId) {
        const detailResponse = await branchService.getBranchDetail(
          currentBranchId
        );
        const detail = normalizeBranchDetail(detailResponse);
        setActiveBranchDetail(detail);
        await updateBranch(currentBranchId, detail);
      }
      setHasLoaded(true);
    } catch (err) {
      if (__DEV__) {
        console.error("Error initializing branch selector", err);
      }
      setError("No se pudieron cargar las sucursales.");
    } finally {
      setIsLoading(false);
    }
  }, [branchId, updateBranch, canChangeBranch]);

  useEffect(() => {
    if (!hasLoaded) {
      fetchInitialData();
    }
  }, [fetchInitialData, hasLoaded]);

  const handleOpenModal = () => {
    if (!canChangeBranch) {
      return;
    }
    setIsModalVisible(true);
  };

  const handleSelectBranch = async (branch) => {
    if (!canChangeBranch || !branch || branch.id === branchId) {
      setIsModalVisible(false);
      return;
    }

    setIsUpdating(true);
    setError(null);
    try {
      await branchService.setDefaultAccess(branch.id);
      const detailResponse = await branchService.getBranchDetail(branch.id);
      const detail = normalizeBranchDetail(detailResponse);
      setActiveBranchDetail(detail);
      await updateBranch(branch.id, detail);
      triggerGlobalRefresh();
      setIsModalVisible(false);
    } catch (err) {
      if (__DEV__) {
        console.error("Error al actualizar sucursal", err);
      }
      setError("No se pudo actualizar la sucursal. Intenta nuevamente.");
    } finally {
      setIsUpdating(false);
    }
  };

  const activeBranchLabel = useMemo(
    () => formatBranchLabel(activeBranchDetail),
    [activeBranchDetail]
  );

  const renderBranchOption = (branch) => {
    const isSelected = branch?.id === branchId;
    return (
      <TouchableOpacity
        key={branch.id}
        style={[
          styles.branchOption,
          { borderColor: isSelected ? iconColor : borderColor },
        ]}
        onPress={() => handleSelectBranch(branch)}
        activeOpacity={0.85}
        disabled={isUpdating || !canChangeBranch}
      >
        <View style={styles.branchInfo}>
          <Text style={[styles.branchName, { color: theme.text }]}>
            {branch.name ?? `Sucursal #${branch.id}`}
          </Text>
          <Text style={[styles.branchMeta, { color: theme.icon }]}>
            ID: {branch.id}
          </Text>
        </View>
        <View style={[styles.radioOuter, { borderColor: iconColor }]}>
          {isSelected ? (
            <View style={[styles.radioInner, { backgroundColor: iconColor }]} />
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <TouchableOpacity
        onPress={handleOpenModal}
        style={[
          styles.branchButton,
          { borderColor, backgroundColor: theme.card },
          !canChangeBranch && styles.branchButtonDisabled,
        ]}
        activeOpacity={0.85}
        disabled={!canChangeBranch}
      >
        <Feather name="map-pin" size={16} color={iconColor} />
        <View style={styles.branchButtonText}>
          <Text style={[styles.branchButtonLabel, { color: theme.text }]}>
            Sucursal
          </Text>
          <Text
            style={[styles.branchButtonValue, { color: theme.text }]}
            numberOfLines={1}
          >
            {activeBranchLabel}
          </Text>
        </View>
        {canChangeBranch ? (
          <Feather name="chevron-down" size={16} color={theme.icon} />
        ) : null}
      </TouchableOpacity>
      <Modal
        transparent
        animationType="fade"
        visible={canChangeBranch && isModalVisible}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            onPress={() => setIsModalVisible(false)}
          />
          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.background, borderColor },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                Selecciona una sucursal
              </Text>
              {isUpdating && (
                <ActivityIndicator size="small" color={iconColor} />
              )}
            </View>
            {error ? (
              <Text style={[styles.errorLabel, { color: theme.error }]}>
                {error}
              </Text>
            ) : null}
            {isLoading ? (
              <View style={styles.loaderWrapper}>
                <ActivityIndicator size="small" color={iconColor} />
              </View>
            ) : canChangeBranch ? (
              <View style={styles.branchList}>
                {branches.map(renderBranchOption)}
              </View>
            ) : (
              <Text style={[styles.fixedBranchHint, { color: theme.icon }]}>
                No tienes permisos para cambiar de sucursal.
              </Text>
            )}
            {activeBranchDetail ? (
              <View
                style={[
                  styles.activeCard,
                  { backgroundColor: `${iconColor}12` },
                ]}
              >
                <Text style={[styles.activeTitle, { color: theme.text }]}>
                  Sucursal activa
                </Text>
                <Text
                  style={[styles.activeDescription, { color: theme.icon }]}
                  numberOfLines={2}
                >
                  {formatBranchLabel(activeBranchDetail)}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  branchButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    gap: 8,
    maxWidth: 260,
    flexShrink: 1,
  },
  branchButtonDisabled: {
    opacity: 0.6,
  },
  branchButtonText: {
    flexGrow: 1,
  },
  branchButtonLabel: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  branchButtonValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  fixedBranchHint: {
    fontSize: 12,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000055",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    padding: 16,
    paddingTop: 72,
  },
  modalCard: {
    width: 320,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  errorLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  loaderWrapper: {
    paddingVertical: 32,
  },
  branchList: {
    gap: 8,
  },
  branchOption: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  branchInfo: {
    flex: 1,
    marginRight: 12,
  },
  branchName: {
    fontSize: 15,
    fontWeight: "600",
  },
  branchMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  activeCard: {
    marginTop: 8,
    padding: 12,
    borderRadius: 16,
  },
  activeTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 4,
  },
  activeDescription: {
    fontSize: 13,
  },
});
