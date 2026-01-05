import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

import { Colors } from '@/constants/theme';
import { SAMPLE_USERS } from '@/constants/sample-users';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { userService } from '@/services/user-service';
import { useAuth } from '@/contexts/auth-context';

const TABS = [
  { id: 'perfil', label: 'Perfil', icon: 'user' },
  { id: 'seguridad', label: 'Seguridad', icon: 'shield' },
];

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

const getParamValue = (value) => {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
};

export default function UserDetailScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const cardBackground = colorScheme === 'dark' ? '#0F172A' : '#FFFFFF';
  const { branchId } = useAuth();
  const keyboardOffset = Platform.select({ ios: 140, android: 90, default: 90 });
  const paramId = getParamValue(params.id);
  const paramName = getParamValue(params.name);
  const paramEmail = getParamValue(params.email);
  const paramPhone = getParamValue(params.phone);
  const paramRole = getParamValue(params.role);
  const paramDisplayRole = getParamValue(params.displayRole);
  const paramActive = getParamValue(params.active);
  const paramImage = getParamValue(params.image);

  const user = useMemo(() => {
    const fallback = SAMPLE_USERS.find((candidate) => candidate.id === paramId);
    const parseBoolean = (value, defaultValue = false) => {
      const normalized = value;
      if (normalized === undefined) {
        return defaultValue;
      }
      if (typeof normalized === 'string') {
        return normalized === 'true';
      }
      return !!normalized;
    };

    return {
      id: paramId ?? fallback?.id ?? '',
      name: paramName ?? fallback?.name ?? 'Usuario',
      email: paramEmail ?? fallback?.email ?? 'sin-correo@revi.com',
      phone: paramPhone ?? fallback?.phone ?? 'Sin teléfono',
      role: paramRole ?? fallback?.role ?? 'Sin rol',
      displayRole: paramDisplayRole ?? fallback?.displayRole ?? fallback?.role ?? 'Sin rol',
      active: parseBoolean(paramActive, fallback?.active ?? false),
      image: paramImage ?? fallback?.image ?? null,
      branch: 'Sucursal Pinulito Central',
    };
  }, [paramId, paramName, paramEmail, paramPhone, paramRole, paramDisplayRole, paramActive, paramImage]);

  const [profile, setProfile] = useState(user);
  const [formValues, setFormValues] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
  });
  const [activeTab, setActiveTab] = useState('perfil');
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(user.image ?? null);
  const [passwordForm, setPasswordForm] = useState({ password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    setProfile((prev) => {
      if (
        prev.id === user.id &&
        prev.name === user.name &&
        prev.email === user.email &&
        prev.phone === user.phone &&
        prev.active === user.active &&
        prev.displayRole === user.displayRole &&
        prev.image === user.image
      ) {
        return prev;
      }
      return user;
    });
    setFormValues((prev) => {
      if (prev.name === user.name && prev.email === user.email && prev.phone === user.phone) {
        return prev;
      }
      return { name: user.name, email: user.email, phone: user.phone };
    });
    setProfileImage((prev) => {
      const nextImage = user.image ?? null;
      if (prev === nextImage) {
        return prev;
      }
      return nextImage;
    });
  }, [user.id, user.name, user.email, user.phone, user.active, user.displayRole, user.image, user]);

  const statusColor = profile.active ? theme.success : theme.error;

  const handlePickImage = async () => {
    if (!profile?.id || !profile?.role) {
      Alert.alert('Acción no disponible', 'No se encontró el usuario a actualizar.');
      return;
    }
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso requerido', 'Necesitamos acceso a tus fotos para actualizar la imagen del usuario.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (result.canceled) {
        return;
      }
      const asset = result.assets?.[0];
      if (!asset?.uri) {
        Alert.alert('Error', 'No se pudo leer la imagen seleccionada. Intenta nuevamente.');
        return;
      }

      let fileSize = asset.fileSize;
      if (!fileSize) {
        try {
          const info = await FileSystem.getInfoAsync(asset.uri);
          fileSize = info?.size ?? null;
        } catch (infoError) {
          if (__DEV__) {
            console.warn('No se pudo determinar el tamaño de la imagen', infoError);
          }
        }
      }

      if (fileSize && fileSize > MAX_IMAGE_SIZE) {
        Alert.alert('Imagen demasiado grande', 'Selecciona una imagen que pese menos de 2 MB.');
        return;
      }

      setIsUploadingImage(true);
      try {
        const response = await userService.changeImageByRole(profile.role, profile.id, {
          uri: asset.uri,
          type: asset.mimeType ?? asset.type ?? 'image/jpeg',
          name: asset.fileName ?? `profile-${profile.id}.jpg`,
        });
        const updatedResource =
          response?.data?.data ??
          response?.data?.user ??
          response?.data ??
          response;
        const resolvedImage = updatedResource?.image ?? asset.uri;
        setProfile((prev) => ({ ...prev, image: resolvedImage }));
        setProfileImage(resolvedImage);
      } catch (uploadError) {
        const serverMessage =
          uploadError?.response?.data?.message ??
          uploadError?.response?.data?.errors?.image?.[0] ??
          'No se pudo actualizar la imagen del usuario.';
        Alert.alert('Error', serverMessage);
        if (__DEV__) {
          console.error('Error actualizando imagen', uploadError);
        }
      } finally {
        setIsUploadingImage(false);
      }
    } catch (pickerError) {
      Alert.alert('Error', 'Ocurrió un problema al seleccionar la imagen. Inténtalo de nuevo.');
      if (__DEV__) {
        console.error('Image picker error', pickerError);
      }
    }
  };

  const handleEditToggle = () => {
    setFormValues({ name: profile.name, email: profile.email, phone: profile.phone });
    setIsEditing((prev) => !prev);
  };

  const handleFormChange = (key, value) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveProfile = async () => {
    const trimmedName = formValues.name.trim();
    const trimmedEmail = formValues.email.trim();
    const trimmedPhone = formValues.phone.trim();
    if (!trimmedName || !trimmedEmail) {
      Alert.alert('Campos incompletos', 'Nombre y correo son obligatorios.');
      return;
    }
    if (!profile?.id) {
      Alert.alert('Error', 'No se encontró el identificador del usuario.');
      return;
    }
    setIsUpdatingProfile(true);
    try {
      const payload = {
        name: trimmedName,
        email: trimmedEmail,
        country_code: '+502',
      };
      if (typeof profile.active === 'boolean') {
        payload.status = profile.active ? 5 : 10;
      }
      if (trimmedPhone) {
        payload.phone = trimmedPhone;
      }
      if (branchId) {
        payload.branch_id = branchId;
      }

      await userService.updateByRole(profile.role, profile.id, payload);
      setProfile((prev) => ({
        ...prev,
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone || 'Sin teléfono',
      }));
      setFormValues({ name: trimmedName, email: trimmedEmail, phone: trimmedPhone });
      setIsEditing(false);
    } catch (error) {
      const serverMessage =
        error?.response?.data?.message ??
        error?.response?.data?.errors?.message?.[0] ??
        'No se pudo actualizar la información del usuario.';
      Alert.alert('Error', serverMessage);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handlePasswordChange = (key, value) => {
    setPasswordForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSavePassword = async () => {
    const trimmedPassword = passwordForm.password.trim();
    const trimmedConfirm = passwordForm.confirm.trim();
    if (!trimmedPassword || !trimmedConfirm) {
      Alert.alert('Campos incompletos', 'Completa y confirma la nueva contraseña.');
      return;
    }
    if (trimmedPassword.length < 6) {
      Alert.alert('Contraseña inválida', 'La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (trimmedPassword !== trimmedConfirm) {
      Alert.alert('Contraseñas diferentes', 'Asegúrate de que ambas contraseñas coincidan.');
      return;
    }
    if (!profile?.id) {
      Alert.alert('Error', 'No se encontró el identificador del usuario.');
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await userService.changePasswordByRole(profile.role, profile.id, {
        password: trimmedPassword,
        passwordConfirmation: trimmedConfirm,
      });
      Alert.alert('Contraseña actualizada', 'La contraseña se actualizó correctamente.');
      setPasswordForm({ password: '', confirm: '' });
      setShowPassword(false);
      setShowConfirmPassword(false);
    } catch (error) {
      const serverMessage =
        error?.response?.data?.message ??
        error?.response?.data?.errors?.message?.[0] ??
        'No se pudo actualizar la contraseña.';
      Alert.alert('Error', serverMessage);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const sectionSpacing = 20;

  const renderProfileCard = () => (
    <View
      style={[
        styles.profileCard,
        { backgroundColor: cardBackground, borderColor: `${theme.icon}1A`, marginBottom: sectionSpacing },
      ]}
    >
      <View style={styles.profileBanner} />
      <View style={styles.profileContent}>
        <View style={styles.profileImageWrapper}>
        <View style={styles.profileImageShadow}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.profileImage} contentFit="cover" />
          ) : (
            <View style={styles.profilePlaceholder}>
              <Feather name="user" size={48} color="#FFFFFF" />
            </View>
          )}
          {isUploadingImage && (
            <View style={styles.uploadOverlay}>
              <ActivityIndicator size="small" color="#FFFFFF" />
            </View>
          )}
          <TouchableOpacity
            style={[styles.cameraButton, isUploadingImage && styles.cameraButtonDisabled]}
            onPress={handlePickImage}
            activeOpacity={0.85}
            disabled={isUploadingImage}
          >
            <Feather name="camera" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        </View>
        <View style={styles.profileInfo}>
          <Text style={[styles.profileName, { color: theme.text }]}>{profile.name}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>{(profile.displayRole ?? profile.role)?.toUpperCase()}</Text>
          </View>
          <View style={styles.profileStatusRow}>
            <Text style={[styles.profileStatusLabel, { color: theme.icon }]}>Estado</Text>
            <View style={[styles.statusPill, { backgroundColor: `${statusColor}15` }]}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusText, { color: statusColor }]}>{profile.active ? 'Activo' : 'Inactivo'}</Text>
            </View>
          </View>
        </View>
        <View />
      </View>
    </View>
  );

  const renderTabs = () => (
    <View
      style={[styles.tabsCard, { backgroundColor: cardBackground, borderColor: `${theme.icon}14`, marginBottom: sectionSpacing }]}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.tabRow}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[
                  styles.tabButton,
                  isActive && { borderBottomColor: Colors.palette.primary, backgroundColor: `${Colors.palette.primary}10` },
                ]}
                activeOpacity={0.85}
              >
                <Feather
                  name={tab.icon}
                  size={14}
                  color={isActive ? Colors.palette.primary : theme.icon}
                  style={styles.tabIcon}
                />
                <Text style={[styles.tabLabel, { color: isActive ? Colors.palette.primary : theme.icon }]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );

  const renderProfileTab = () => (
    <View
      style={[styles.panelCard, { backgroundColor: cardBackground, borderColor: `${theme.icon}14`, marginBottom: sectionSpacing }]}
    >
      <View style={styles.panelHeader}>
        <Text style={[styles.panelTitle, { color: theme.text }]}>Información básica</Text>
        <TouchableOpacity
          onPress={handleEditToggle}
          style={[styles.secondaryButton, styles.inlineButton, { borderColor: `${theme.icon}33`, backgroundColor: `${theme.icon}0D` }]}
          activeOpacity={0.85}
        >
          <Feather name="edit-2" size={14} color={theme.icon} style={styles.buttonIconSpacing} />
          <Text style={[styles.secondaryButtonText, { color: theme.icon }]}>{isEditing ? 'Cancelar' : 'Editar'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.formGrid}>
        <View style={[styles.formField, styles.formFieldSpacing]}>
          <Text style={[styles.fieldLabel, { color: theme.icon }]}>Correo electrónico</Text>
          {isEditing ? (
            <TextInput
              value={formValues.email}
              onChangeText={(text) => handleFormChange('email', text)}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[styles.textInput, { borderColor: `${theme.icon}33`, color: theme.text }]}
              placeholder="usuario@correo.com"
              placeholderTextColor={`${theme.icon}55`}
            />
          ) : (
            <View style={[styles.fieldValueBox, { borderColor: `${theme.icon}11`, backgroundColor: `${theme.icon}08` }]}>
              <Text style={[styles.fieldValue, { color: theme.text }]}>{profile.email}</Text>
            </View>
          )}
        </View>

        <View style={[styles.formField, styles.formFieldSpacing]}>
          <Text style={[styles.fieldLabel, { color: theme.icon }]}>Número de teléfono</Text>
          {isEditing ? (
            <TextInput
              value={formValues.phone}
              onChangeText={(text) => handleFormChange('phone', text)}
              keyboardType="phone-pad"
              style={[styles.textInput, { borderColor: `${theme.icon}33`, color: theme.text }]}
              placeholder="+502 0000 0000"
              placeholderTextColor={`${theme.icon}55`}
            />
          ) : (
            <View style={[styles.fieldValueBox, { borderColor: `${theme.icon}11`, backgroundColor: `${theme.icon}08` }]}>
              <Text style={[styles.fieldValue, { color: theme.text }]}>{profile.phone}</Text>
            </View>
          )}
        </View>

        <View style={[styles.formField, styles.fullWidthField, styles.formFieldSpacing]}>
          <Text style={[styles.fieldLabel, { color: theme.icon }]}>Nombre completo</Text>
          {isEditing ? (
            <TextInput
              value={formValues.name}
              onChangeText={(text) => handleFormChange('name', text)}
              style={[styles.textInput, { borderColor: `${theme.icon}33`, color: theme.text }]}
              placeholder="Nombre del usuario"
              placeholderTextColor={`${theme.icon}55`}
            />
          ) : (
            <View style={[styles.fieldValueBox, { borderColor: `${theme.icon}11`, backgroundColor: `${theme.icon}08` }]}>
              <Text style={[styles.fieldValue, { color: theme.text }]}>{profile.name}</Text>
            </View>
          )}
        </View>
      </View>

      {isEditing && (
        <View style={styles.editActions}>
          <TouchableOpacity
            style={[styles.saveButton, isUpdatingProfile && styles.saveButtonDisabled]}
            onPress={handleSaveProfile}
            activeOpacity={0.85}
            disabled={isUpdatingProfile}
          >
            <Feather name="save" size={16} color="#FFFFFF" style={styles.buttonIconSpacing} />
            <Text style={styles.saveButtonText}>{isUpdatingProfile ? 'Guardando...' : 'Guardar cambios'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.secondaryButton,
              styles.inlineButton,
              styles.editCancelButton,
              { borderColor: `${theme.icon}33`, backgroundColor: `${theme.icon}0D` },
            ]}
            onPress={handleEditToggle}
            activeOpacity={0.85}
          >
            <Feather name="x" size={16} color={theme.icon} style={styles.buttonIconSpacing} />
            <Text style={[styles.secondaryButtonText, { color: theme.icon }]}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderSecurityTab = () => (
    <View
      style={[styles.panelCard, { backgroundColor: cardBackground, borderColor: `${theme.icon}14`, marginBottom: sectionSpacing }]}
    >
      <Text style={[styles.panelTitle, { color: theme.text }]}>Seguridad</Text>
      <Text style={[styles.passwordDescription, { color: theme.icon }]}>
        Define una nueva contraseña segura para este usuario.
      </Text>
      <View style={styles.passwordField}>
        <Text style={[styles.fieldLabel, { color: theme.icon }]}>Nueva contraseña</Text>
        <View style={[styles.passwordInputWrapper, { borderColor: `${theme.icon}33`, backgroundColor: `${theme.icon}08` }]}>
          <TextInput
            value={passwordForm.password}
            onChangeText={(text) => handlePasswordChange('password', text)}
            placeholder="Ingresa la nueva contraseña"
            placeholderTextColor={`${theme.icon}55`}
            secureTextEntry={!showPassword}
            style={[styles.passwordInput, { color: theme.text }]}
          />
          <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)}>
            <Feather name={showPassword ? 'eye-off' : 'eye'} size={16} color={theme.icon} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.passwordField}>
        <Text style={[styles.fieldLabel, { color: theme.icon }]}>Confirmar contraseña</Text>
        <View style={[styles.passwordInputWrapper, { borderColor: `${theme.icon}33`, backgroundColor: `${theme.icon}08` }]}>
          <TextInput
            value={passwordForm.confirm}
            onChangeText={(text) => handlePasswordChange('confirm', text)}
            placeholder="Confirma la nueva contraseña"
            placeholderTextColor={`${theme.icon}55`}
            secureTextEntry={!showConfirmPassword}
            style={[styles.passwordInput, { color: theme.text }]}
          />
          <TouchableOpacity onPress={() => setShowConfirmPassword((prev) => !prev)}>
            <Feather name={showConfirmPassword ? 'eye-off' : 'eye'} size={16} color={theme.icon} />
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.saveButton, isUpdatingPassword && styles.saveButtonDisabled]}
        onPress={handleSavePassword}
        activeOpacity={0.85}
        disabled={isUpdatingPassword}
      >
        <Feather name="shield" size={16} color="#FFFFFF" style={styles.buttonIconSpacing} />
        <Text style={styles.saveButtonText}>{isUpdatingPassword ? 'Actualizando...' : 'Actualizar contraseña'}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoider}
      behavior="padding"
      keyboardVerticalOffset={keyboardOffset}
    >
      <ScrollView
        style={[styles.screen, { backgroundColor: colorScheme === 'dark' ? '#020816' : '#F3F4F6' }]}
        contentContainerStyle={[
          styles.screenContent,
          isEditing && styles.screenContentEditing,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.body}>
          <View style={styles.backButtonWrapper}>
            <TouchableOpacity
              onPress={() => router.push('/(drawer)/users')}
              style={[
                styles.backButton,
                styles.backButtonTop,
                { borderColor: `${theme.icon}22`, backgroundColor: `${theme.tint}12` },
              ]}
              activeOpacity={0.85}
            >
              <Feather name="arrow-left" size={16} color={theme.tint} style={styles.buttonIconSpacing} />
              <Text style={[styles.backButtonText, { color: theme.tint }]}>Volver a usuarios</Text>
            </TouchableOpacity>
          </View>
          {renderProfileCard()}
          {renderTabs()}
          {activeTab === 'perfil' ? renderProfileTab() : renderSecurityTab()}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoider: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  backButtonTop: {
    marginBottom: 20,
  },
  backButtonWrapper: {
    alignItems: 'flex-start',
  },
  screenContent: {
    flexGrow: 1,
    paddingBottom: 48,
  },
  screenContentEditing: {
    paddingBottom: 220,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  profileCard: {
    borderWidth: 1,
    borderRadius: 24,
    overflow: 'hidden',
  },
  profileBanner: {
    height: 120,
    backgroundColor: '#0F766E',
  },
  profileContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    marginTop: -48,
  },
  profileImageWrapper: {
    alignItems: 'center',
  },
  profileImageShadow: {
    width: 128,
    height: 128,
    borderRadius: 28,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    backgroundColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0D9488',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 10 },
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
  },
  profilePlaceholder: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0E7490',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    shadowColor: '#DC2626',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  cameraButtonDisabled: {
    opacity: 0.7,
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00000055',
  },
  profileInfo: {
    alignItems: 'center',
    marginTop: 20,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  roleBadge: {
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FEF3C7',
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
    letterSpacing: 1,
  },
  profileStatusRow: {
    marginTop: 18,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  profileStatusLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    marginRight: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  profileInfoText: {
    fontSize: 14,
    marginTop: 4,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderWidth: 1,
    borderRadius: 16,
  },
  secondaryButtonText: {
    fontWeight: '600',
  },
  buttonIconSpacing: {
    marginRight: 8,
  },
  tabsCard: {
    borderWidth: 1,
    borderRadius: 24,
  },
  tabRow: {
    flexDirection: 'row',
  },
  tabButton: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabIcon: {
    marginRight: 8,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  panelCard: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 20,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  inlineButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  formGrid: {},
  formField: {
    flex: 1,
  },
  formFieldSpacing: {
    marginBottom: 20,
  },
  fullWidthField: {
    width: '100%',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  fieldValueBox: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  fieldValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
  },
  editActions: {
    flexDirection: 'row',
    marginTop: 24,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#10B981',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    marginRight: 12,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  editCancelButton: {
    flex: 1,
  },
  backButton: {
    paddingVertical: 14,
    borderWidth: 1,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  backButtonText: {
    fontWeight: '600',
  },
  passwordDescription: {
    marginTop: 6,
    marginBottom: 20,
    fontSize: 14,
  },
  passwordField: {
    marginBottom: 20,
  },
  passwordInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
  },
});
