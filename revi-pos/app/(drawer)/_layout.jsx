import { useMemo, useState, useCallback } from 'react';
import { Redirect, useRouter, usePathname } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { BranchSelector } from "@/components/branch-selector";
import { getDrawerScreenNameByUrl } from "@/constants/navigation";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/contexts/auth-context";
import { useColorScheme } from "@/hooks/use-color-scheme";

function CustomDrawerContent(props) {
  const { email, onSignOut, theme, navigation, hasPermission } = props;
  const router = useRouter();
  const pathname = usePathname();
  const currentRoute = props.state.routeNames[props.state.index];
  
  // Verificar si tiene permiso para ver Settings
  const canViewSettings = hasPermission ? hasPermission('settings') : false;
  
  // Verificar si tiene algún permiso de usuarios
  const canViewUsers = hasPermission ? (
    hasPermission('administrators') || hasPermission('administrators_show') ||
    hasPermission('customers') || hasPermission('customers_show') ||
    hasPermission('employees') || hasPermission('employees_show') ||
    hasPermission('chefs') || hasPermission('chefs_show') ||
    hasPermission('administrators_create') || hasPermission('administrators_edit') || hasPermission('administrators_delete') ||
    hasPermission('customers_create') || hasPermission('customers_edit') || hasPermission('customers_delete') ||
    hasPermission('employees_create') || hasPermission('employees_edit') || hasPermission('employees_delete') ||
    hasPermission('chefs_create') || hasPermission('chefs_edit') || hasPermission('chefs_delete')
  ) : false;
  
  // Verificar si tiene algún permiso de recetas
  const canViewRecipes = hasPermission ? (
    hasPermission('recipes') || hasPermission('recipes_show') ||
    hasPermission('recipes_create') || hasPermission('recipes_edit') || hasPermission('recipes_delete')
  ) : false;
  
  // Detectar si estamos en la sección de configuraciones
  const isInSettings = currentRoute?.includes('settings') || pathname?.includes('/settings/');

  const handleSettingsPress = () => {
    // Cerrar el drawer inmediatamente
    navigation.closeDrawer();
    // Navegar a configuraciones sin delay
    router.push('/(drawer)/settings/empresa');
  };

  const handleNavigation = (routeName) => {
    navigation.closeDrawer();
    router.push(routeName);
  };

  const handleBackToDashboard = () => {
    navigation.closeDrawer();
    router.push('/(drawer)/dashboard');
  };

  // Opciones de configuraciones
  const settingsOptions = [
    { key: 'empresa', label: 'Empresa', route: '/(drawer)/settings/empresa' },
    { key: 'sitio', label: 'Sitio', route: '/(drawer)/settings/sitio' },
    { key: 'sucursales', label: 'Sucursales', route: '/(drawer)/settings/sucursales' },
    { key: 'alerta-de-notificaciones', label: 'Alerta de Notificaciones', route: '/(drawer)/settings/alerta-de-notificaciones' },
    { key: 'tema', label: 'Tema', route: '/(drawer)/settings/tema' },
    { key: 'monedas', label: 'Monedas', route: '/(drawer)/settings/monedas' },
    { key: 'categorias-de-productos', label: 'Categorías de Productos', route: '/(drawer)/settings/categorias-de-productos' },
    { key: 'categorias-de-complementos', label: 'Categorías de Complementos', route: '/(drawer)/settings/categorias-de-complementos' },
    { key: 'impuestos', label: 'Impuestos', route: '/(drawer)/settings/impuestos' },
    { key: 'roles-y-permisos', label: 'Roles y Permisos', route: '/(drawer)/settings/roles-y-permisos' },
    { key: 'pasarela-sms', label: 'Pasarela SMS', route: '/(drawer)/settings/pasarela-sms' },
    { key: 'pasarela-de-pago', label: 'Pasarela de Pago', route: '/(drawer)/settings/pasarela-de-pago' },
  ];

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={[
        styles.drawerContainer,
        { backgroundColor: theme.background },
      ]}
    >
      <View style={styles.profileSection}>
        <View style={[styles.avatar, { backgroundColor: theme.tint }]}>
          <Text style={styles.avatarLabel}>{email?.[0]?.toUpperCase()}</Text>
        </View>
        <View>
          <Text style={[styles.profileLabel, { color: theme.text }]}>
            Conectado
          </Text>
          <Text style={[styles.profileEmail, { color: theme.icon }]}>
            {email}
          </Text>
        </View>
      </View>

      {(isInSettings && canViewSettings) ? (
        // Mostrar opciones de configuraciones solo si tiene permiso
        <>
          <TouchableOpacity
            onPress={handleBackToDashboard}
            style={[styles.backButton, { borderBottomColor: theme.icon + '30' }]}
            activeOpacity={0.7}
          >
            <View style={styles.backContent}>
              <Feather name="arrow-left" size={20} color={theme.icon} />
              <Text style={[styles.backText, { color: theme.text }]}>Volver</Text>
            </View>
          </TouchableOpacity>

          {settingsOptions.map((option) => {
            // Verificar si la ruta actual coincide con esta opción
            const isActive = pathname?.includes(`/settings/${option.key}`);
            
            return (
              <DrawerItem
                key={option.key}
                label={option.label}
                focused={isActive}
                activeTintColor={theme.tint}
                inactiveTintColor={theme.icon}
                labelStyle={{ fontWeight: '600' }}
                onPress={() => handleNavigation(option.route)}
              />
            );
          })}
        </>
      ) : (
        // Mostrar opciones principales
        <>
          <DrawerItem
            label="Dashboard"
            focused={currentRoute === 'dashboard'}
            activeTintColor={theme.tint}
            inactiveTintColor={theme.icon}
            labelStyle={{ fontWeight: '600' }}
            onPress={() => handleNavigation('/(drawer)/dashboard')}
          />

          <DrawerItem
            label="Productos"
            focused={currentRoute === 'products'}
            activeTintColor={theme.tint}
            inactiveTintColor={theme.icon}
            labelStyle={{ fontWeight: '600' }}
            onPress={() => handleNavigation('/(drawer)/products')}
          />

          {/* Solo mostrar Recetas si tiene algún permiso de recetas */}
          {canViewRecipes && (
            <DrawerItem
              label="Recetas"
              focused={currentRoute === 'recipes'}
              activeTintColor={theme.tint}
              inactiveTintColor={theme.icon}
              labelStyle={{ fontWeight: '600' }}
              onPress={() => handleNavigation('/(drawer)/recipes')}
            />
          )}

          <DrawerItem
            label="Complementos"
            focused={currentRoute === 'complements'}
            activeTintColor={theme.tint}
            inactiveTintColor={theme.icon}
            labelStyle={{ fontWeight: '600' }}
            onPress={() => handleNavigation('/(drawer)/complements')}
          />

          <DrawerItem
            label="Reporte de Ventas"
            focused={currentRoute === 'sales-report'}
            activeTintColor={theme.tint}
            inactiveTintColor={theme.icon}
            labelStyle={{ fontWeight: '600' }}
            onPress={() => handleNavigation('/(drawer)/sales-report')}
          />

          {/* Solo mostrar Usuarios si tiene algún permiso de usuarios */}
          {canViewUsers && (
            <DrawerItem
              label="Usuarios"
              focused={currentRoute === 'users'}
              activeTintColor={theme.tint}
              inactiveTintColor={theme.icon}
              labelStyle={{ fontWeight: '600' }}
              onPress={() => handleNavigation('/(drawer)/users')}
            />
          )}

          {/* Solo mostrar Configuraciones si tiene el permiso */}
          {canViewSettings && (
            <DrawerItem
              label="Configuraciones"
              focused={currentRoute === 'settings'}
              activeTintColor={theme.tint}
              inactiveTintColor={theme.icon}
              labelStyle={{ fontWeight: '600' }}
              onPress={handleSettingsPress}
            />
          )}
        </>
      )}

      <TouchableOpacity
        onPress={onSignOut}
        activeOpacity={0.8}
        style={[styles.signOutButton, { borderColor: theme.icon }]}
      >
        <Text style={[styles.signOutText, { color: theme.icon }]}>
          Cerrar sesión
        </Text>
      </TouchableOpacity>
    </DrawerContentScrollView>
  );
}

function InlineModal({ visible, onClose, theme, children }) {
  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.inlineModalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.inlineModalCard,
            { backgroundColor: theme.background },
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
}

function HeaderActions({ theme, user, onSignOut }) {
  const [userModalVisible, setUserModalVisible] = useState(false);

  const initials =
    user?.name
      ?.split(" ")
      ?.map((chunk) => chunk[0])
      ?.join("")
      ?.slice(0, 2)
      ?.toUpperCase() ??
    user?.email?.[0]?.toUpperCase() ??
    "?";

  const handleSignOutPress = () => {
    setUserModalVisible(false);
    onSignOut?.();
  };

  return (
    <View style={styles.headerActions}>
      <BranchSelector theme={theme} />

      <TouchableOpacity
        onPress={() => {}}
        style={[styles.iconOnlyButton, { borderColor: `${theme.icon}33` }]}
        activeOpacity={0.85}
        accessibilityLabel="Ir al POS"
      >
        <Feather name="cpu" size={18} color={theme.text} />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => setUserModalVisible(true)}
        style={[styles.userButton, { borderColor: `${theme.icon}33` }]}
        activeOpacity={0.85}
        accessibilityLabel="Información del usuario"
      >
        <View style={[styles.userAvatar, { backgroundColor: theme.tint }]}>
          <Text style={styles.userInitials}>{initials}</Text>
        </View>
        <Feather name="chevron-down" size={16} color={theme.icon} />
      </TouchableOpacity>

      <InlineModal
        visible={userModalVisible}
        onClose={() => setUserModalVisible(false)}
        theme={theme}
      >
        <Text style={[styles.modalTitle, { color: theme.text }]}>Perfil</Text>
        <Text style={[styles.modalLabel, { color: theme.icon }]}>Nombre</Text>
        <Text style={[styles.modalValue, { color: theme.text }]}>
          {user?.name ?? "Usuario"}
        </Text>
        <Text style={[styles.modalLabel, { color: theme.icon }]}>Correo</Text>
        <Text style={[styles.modalValue, { color: theme.text }]}>
          {user?.email}
        </Text>
        <TouchableOpacity
          onPress={handleSignOutPress}
          style={[
            styles.modalSignOutButton,
            {
              backgroundColor: `${theme.error ?? Colors.palette.error}22`,
              borderColor: theme.error ?? Colors.palette.error,
            },
          ]}
          activeOpacity={0.85}
        >
          <Feather
            name="log-out"
            size={16}
            color={theme.error ?? Colors.palette.error}
          />
          <Text
            style={[
              styles.modalSignOutLabel,
              { color: theme.error ?? Colors.palette.error },
            ]}
          >
            Cerrar sesión
          </Text>
        </TouchableOpacity>
      </InlineModal>
    </View>
  );
}

const flattenMenuItems = (menuItems = []) => {
  const flattened = [];
  menuItems.forEach((item) => {
    if (!item) return;
    flattened.push(item);
    if (Array.isArray(item.children)) {
      item.children.forEach((child) => flattened.push(child));
    }
  });
  return flattened;
};

export default function DrawerLayout() {
  const { user, menu, permissions, signOut, isLoading, hasPermission } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  const handleSignOut = () => {
    signOut();
    router.replace("/");
  };

  const isUrlAllowed = useCallback((url) => {
    if (!url || url === '#') return false;
    const permission = permissions?.find((perm) => perm?.url === url);
    if (permission) {
      return !!permission.access;
    }
    return true;
  }, [permissions]);

  const availableDrawerScreens = useMemo(() => {
    const flattened = flattenMenuItems(menu ?? []);
    const filtered = flattened
      .filter((item) => item?.url && item.url !== "#")
      .filter((item) => isUrlAllowed(item.url))
      .map((item) => {
        const screenName = getDrawerScreenNameByUrl(item.url);
        if (!screenName) {
          return null;
        }
        return {
          screenName,
          title: item.name ?? item.language ?? item.url,
        };
      })
      .filter(Boolean);

    const unique = [];
    const seen = new Set();
    filtered.forEach((item) => {
      if (!seen.has(item.screenName)) {
        seen.add(item.screenName);
        unique.push(item);
      }
    });

    if (!unique.length) {
      return [
        { screenName: "dashboard", title: "Dashboard" },
        { screenName: "products", title: "Productos" },
        { screenName: "complements", title: "Complementos" },
        { screenName: "users", title: "Usuarios" },
        { screenName: "sales-report", title: "Reporte de Ventas" },
        { screenName: "settings", title: "Configuraciones" },
      ];
    }

    return unique;
  }, [menu, isUrlAllowed]);

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Redirect href="/" />;
  }

  return (
    <Drawer
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.background,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: `${theme.icon}33`,
          elevation: 4,
          shadowColor: "#000",
          shadowOpacity: colorScheme === "dark" ? 0.35 : 0.12,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
        },
        headerShadowVisible: false,
        headerTitle: "",
        headerRight: () => (
          <HeaderActions theme={theme} user={user} onSignOut={handleSignOut} />
        ),
        headerTintColor: theme.text,
        drawerActiveTintColor: theme.tint,
        drawerInactiveTintColor: theme.icon,
        sceneContainerStyle: { backgroundColor: theme.background },
        drawerType: "slide",
        drawerLabelStyle: { fontWeight: "600" },
      }}
      drawerContent={(props) => (
        <CustomDrawerContent 
          {...props} 
          email={user.email} 
          onSignOut={handleSignOut} 
          theme={theme}
          navigation={props.navigation}
          hasPermission={hasPermission}
        />
      )}
    >
      {availableDrawerScreens.map((item) => (
        <Drawer.Screen
          key={item.screenName}
          name={item.screenName}
          options={{ title: item.title }}
        />
      ))}
      <Drawer.Screen
        name="users/[id]"
        options={{
          drawerItemStyle: { display: "none" },
          headerShown: true,
          title: "",
        }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    paddingVertical: 24,
    paddingBottom: 24,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLabel: {
    color: Colors.palette.textWhite,
    fontWeight: "700",
    fontSize: 18,
  },
  profileLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  profileEmail: {
    fontSize: 12,
  },
  signOutButton: {
    marginTop: 32,
    marginHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  signOutText: {
    fontWeight: "600",
  },
  backButton: {
    padding: 16,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  backContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backArrow: {
    fontSize: 20,
    fontWeight: '700',
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconOnlyButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  userButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingRight: 12,
    paddingLeft: 6,
    height: 42,
    marginRight: 8,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  userInitials: {
    color: Colors.palette.textWhite,
    fontWeight: "700",
  },
  inlineModalOverlay: {
    flex: 1,
    backgroundColor: "#00000020",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    padding: 16,
    paddingTop: 72,
  },
  inlineModalCard: {
    width: 280,
    borderRadius: 16,
    padding: 20,
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  modalLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  modalValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  modalSignOutButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 8,
  },
  modalSignOutLabel: {
    fontWeight: "600",
  },
});
