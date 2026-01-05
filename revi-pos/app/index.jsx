import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';

import { Colors } from '@/constants/theme';
import { getDefaultDrawerPath, getDrawerPathByUrl } from '@/constants/navigation';
import { useAuth } from '@/contexts/auth-context';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    if (isSubmitting) return;
    setErrorMessage('');
    setFieldErrors({});
    setIsSubmitting(true);
    
    try {
      const session = await signIn(email, password);
      const targetPath =
        getDrawerPathByUrl(session?.defaultMenu?.url) ??
        getDrawerPathByUrl(session?.defaultPermission?.url) ??
        getDefaultDrawerPath();
      router.replace(targetPath);
    } catch (error) {
      // Manejar errores de validación (422)
      if (error.response?.status === 422 && error.response?.data?.errors) {
        setFieldErrors(error.response.data.errors);
        // Mostrar el primer error como mensaje general
        const firstError = Object.values(error.response.data.errors)[0];
        setErrorMessage(Array.isArray(firstError) ? firstError[0] : firstError);
      } 
      // Manejar credenciales inválidas (400)
      else if (error.response?.status === 400 && error.response?.data?.errors?.validation) {
        setErrorMessage(error.response.data.errors.validation);
      }
      // Manejar otros errores de red o servidor
      else if (error.response?.status === 500) {
        setErrorMessage('Error del servidor. Intenta de nuevo más tarde.');
      } else if (!error.response) {
        setErrorMessage('Error de conexión. Verifica tu internet.');
      } else {
        setErrorMessage('Credenciales inválidas. Intenta de nuevo.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isLandscape && styles.scrollContentLandscape
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          
          <View style={[
            styles.formWrapper,
            isLandscape && styles.formWrapperLandscape
          ]}>
            {/* Header con gradiente sutil */}
            <View style={[
              styles.headerSection,
              isLandscape && styles.headerSectionLandscape
            ]}>
              <Text style={styles.welcomeTitle}>Bienvenido de nuevo</Text>
              <Text style={styles.welcomeSubtitle}>Inicia sesión para continuar</Text>
            </View>

            {/* Formulario */}
            <View style={styles.formContainer}>
            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <View style={[
                styles.inputWrapper,
                fieldErrors.email && styles.inputWrapperError
              ]}>
                <TextInput
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (fieldErrors.email) {
                      setFieldErrors({ ...fieldErrors, email: null });
                    }
                  }}
                  placeholder="Ingrese su email"
                  placeholderTextColor="#A0A0A0"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  editable={!isSubmitting}
                  style={styles.input}
                />
              </View>
              {fieldErrors.email && (
                <Text style={styles.fieldError}>
                  {Array.isArray(fieldErrors.email) ? fieldErrors.email[0] : fieldErrors.email}
                </Text>
              )}
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contraseña</Text>
              <View style={[
                styles.inputWrapper,
                fieldErrors.password && styles.inputWrapperError
              ]}>
                <TextInput
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (fieldErrors.password) {
                      setFieldErrors({ ...fieldErrors, password: null });
                    }
                  }}
                  placeholder="Ingrese su contraseña"
                  placeholderTextColor="#A0A0A0"
                  secureTextEntry
                  editable={!isSubmitting}
                  style={styles.input}
                />
              </View>
              {fieldErrors.password && (
                <Text style={styles.fieldError}>
                  {Array.isArray(fieldErrors.password) ? fieldErrors.password[0] : fieldErrors.password}
                </Text>
              )}
            </View>

            {/* Error General */}
            {errorMessage && !fieldErrors.email && !fieldErrors.password ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              activeOpacity={0.85}
              disabled={isSubmitting}
              style={[styles.loginButton, isSubmitting && styles.loginButtonDisabled]}>
              <Text style={styles.loginButtonText}>
                {isSubmitting ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              </Text>
            </TouchableOpacity>
          </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 32,
  },
  scrollContentLandscape: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  formWrapper: {
    width: '100%',
  },
  formWrapperLandscape: {
    maxWidth: 500,
    width: '100%',
  },
  
  // Header Section
  headerSection: {
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 140 : 120,
    paddingBottom: 48,
  },
  headerSectionLandscape: {
    paddingTop: 24,
    paddingBottom: 32,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.palette.primaryBlack,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '400',
  },

  // Form Container
  formContainer: {
    backgroundColor: Colors.palette.textWhite,
    borderRadius: 24,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  
  // Input Groups
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.palette.primaryBlack,
    marginBottom: 10,
    letterSpacing: 0.2,
  },
  inputWrapper: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    transition: 'all 0.3s',
  },
  inputWrapperFocused: {
    borderColor: Colors.palette.primary,
    backgroundColor: Colors.palette.textWhite,
    shadowColor: Colors.palette.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 2,
  },
  inputWrapperError: {
    borderColor: Colors.palette.error,
    backgroundColor: '#FEF2F2',
  },
  input: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    color: Colors.palette.primaryBlack,
    fontWeight: '500',
  },
  
  // Error Messages
  fieldError: {
    color: Colors.palette.error,
    fontSize: 13,
    marginTop: 6,
    marginLeft: 4,
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderLeftWidth: 4,
    borderLeftColor: Colors.palette.error,
    padding: 14,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: Colors.palette.error,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },

  // Login Button
  loginButton: {
    backgroundColor: Colors.palette.primary,
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: Colors.palette.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  loginButtonDisabled: {
    opacity: 0.6,
    shadowOpacity: 0.2,
  },
  loginButtonText: {
    color: Colors.palette.textWhite,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
