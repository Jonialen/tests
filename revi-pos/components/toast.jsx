import { useEffect, useRef, useCallback } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

/**
 * Toast component para mostrar notificaciones elegantes
 * @param {boolean} visible - Si el toast está visible
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo de toast: 'success' | 'error' | 'info' | 'warning'
 * @param {number} duration - Duración en ms (default: 3000)
 * @param {function} onHide - Callback cuando se oculta
 */
export function Toast({ visible, message, type = 'success', duration = 3000, onHide }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const hideToast = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (onHide) {
        onHide();
      }
    });
  }, [fadeAnim, slideAnim, onHide]);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        hideToast();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible, duration, fadeAnim, slideAnim, hideToast]);

  const getToastConfig = () => {
    switch (type) {
      case 'success':
        return {
          icon: 'check-circle',
          backgroundColor: Colors.palette.success,
          borderColor: Colors.palette.success,
        };
      case 'error':
        return {
          icon: 'alert-circle',
          backgroundColor: Colors.palette.error,
          borderColor: Colors.palette.error,
        };
      case 'warning':
        return {
          icon: 'alert-triangle',
          backgroundColor: Colors.palette.warning,
          borderColor: Colors.palette.warning,
        };
      case 'info':
      default:
        return {
          icon: 'info',
          backgroundColor: Colors.palette.primary,
          borderColor: Colors.palette.primary,
        };
    }
  };

  if (!visible) return null;

  const config = getToastConfig();

  return (
    <Animated.View
      style={[
        styles.toastContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
          backgroundColor: config.backgroundColor + 'F0',
          borderLeftColor: config.borderColor,
        },
      ]}
    >
      <Feather name={config.icon} size={22} color="#fff" />
      <Text style={styles.toastMessage}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: 80,
    right: 20,
    minWidth: 320,
    maxWidth: 400,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    zIndex: 9999,
  },
  toastMessage: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
});
