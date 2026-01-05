import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/auth';

const SESSION_STORAGE_KEY = 'authSession';

const AuthContext = createContext({
  user: null,
  menu: [],
  permissions: [],
  branchId: null,
  branchDetail: null,
  canChangeBranch: false,
  defaultMenu: null,
  defaultPermission: null,
  isLoading: true,
  refreshKey: 0,
  hasPermission: () => false,
  updateBranch: async () => {},
  triggerGlobalRefresh: () => {},
  signIn: async () => {},
  signOut: () => {},
});

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const loadStoredSession = async () => {
      try {
        const storedSession = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
        if (storedSession) {
          setSession(JSON.parse(storedSession));
        }
      } catch (error) {
        console.error('Error al cargar sesión guardada:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoredSession();
  }, []);

  const storeSession = useCallback(async (nextSession) => {
    if (nextSession) {
      await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    } else {
      await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, []);

  const setAndPersistSession = useCallback(
    async (nextSession) => {
      setSession(nextSession);
      await storeSession(nextSession);
    },
    [storeSession]
  );

  const signIn = useCallback(
    async (email, password) => {
      const response = await authService.login(email, password);
      const canChangeBranch = (response.branch_id ?? 0) === 0;

      const nextSession = {
        user: response.user ?? null,
        branchId: response.branch_id ?? null,
        branchDetail: response.branch ?? null,
        menu: response.menu ?? [],
        permissions: response.permission ?? [],
        defaultPermission: response.defaultPermission ?? null,
        defaultMenu: response.defaultMenu ?? null,
        canChangeBranch,
      };

      await setAndPersistSession(nextSession);
      return nextSession;
    },
    [setAndPersistSession]
  );

  const signOut = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      await setAndPersistSession(null);
      setRefreshKey((prev) => prev + 1);
    }
  }, [setAndPersistSession]);

  const updateBranch = useCallback(
    async (branchId, branchDetail = null) => {
      let shouldTriggerRefresh = false;
      setSession((prev) => {
        const nextSession = {
          ...(prev ?? {}),
          branchId,
          branchDetail: branchDetail ?? prev?.branchDetail ?? null,
        };
        shouldTriggerRefresh =
          branchId !== prev?.branchId || (branchDetail && branchDetail !== prev?.branchDetail);
        storeSession(nextSession);
        return nextSession;
      });
      if (shouldTriggerRefresh) {
        setRefreshKey((prev) => prev + 1);
      }
    },
    [storeSession]
  );

  const triggerGlobalRefresh = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  const hasPermission = useCallback(
    (nameOrUrl) => {
      if (!nameOrUrl || !session?.permissions?.length) {
        return false;
      }

      const target = nameOrUrl.toLowerCase();
      return session.permissions.some((perm) => {
        if (!perm) return false;
        if (perm.name && perm.name.toLowerCase() === target) {
          return !!perm.access;
        }
        if (perm.url && perm.url.toLowerCase() === target) {
          return !!perm.access;
        }
        return false;
      });
    },
    [session?.permissions]
  );

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      menu: session?.menu ?? [],
      permissions: session?.permissions ?? [],
      branchId: session?.branchId ?? null,
      branchDetail: session?.branchDetail ?? null,
      canChangeBranch: session?.canChangeBranch ?? false,
      defaultMenu: session?.defaultMenu ?? null,
      defaultPermission: session?.defaultPermission ?? null,
      isLoading,
      refreshKey,
      hasPermission,
      updateBranch,
      triggerGlobalRefresh,
      signIn,
      signOut,
    }),
    [session, isLoading, refreshKey, hasPermission, updateBranch, triggerGlobalRefresh, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
