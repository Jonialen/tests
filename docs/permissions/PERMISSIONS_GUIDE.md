# 🔐 Sistema de Permisos - Guía de Uso

## 📋 Descripción General

El sistema de permisos controla qué acciones puede realizar cada usuario según su rol. Los permisos se asignan a roles en la pantalla de **Roles y Permisos** y se validan automáticamente en toda la aplicación.

---

## ✅ Componentes del Sistema

### 1. **AuthContext** (`contexts/auth-context.js`)

Almacena y gestiona la información de autenticación del usuario, incluyendo:
- Usuario actual
- Permisos asignados
- Menú disponible
- Función `hasPermission(nameOrUrl)` para verificar permisos

### 2. **Hook usePermissions** (`hooks/use-permissions.js`)

Hook personalizado que facilita la verificación de permisos:

```javascript
const { can, canAny, canAll } = usePermissions();

// Verificar un solo permiso
if (can('users_create')) {
  // El usuario puede crear usuarios
}

// Verificar si tiene al menos uno de varios permisos
if (canAny(['users_edit', 'users_delete'])) {
  // El usuario puede editar O eliminar
}

// Verificar si tiene todos los permisos
if (canAll(['admin', 'super_user'])) {
  // El usuario es admin Y super usuario
}
```

### 3. **Componente ProtectedAction** (`components/protected-action.jsx`)

Componente que envuelve acciones y las oculta/deshabilita según permisos:

```jsx
// Ocultar botón si no tiene permiso
<ProtectedAction permission="users_create">
  <TouchableOpacity onPress={handleCreate}>
    <Text>Crear Usuario</Text>
  </TouchableOpacity>
</ProtectedAction>

// Deshabilitar pero mostrar
<ProtectedAction permission="users_edit" hide={false}>
  {(hasPermission) => (
    <TouchableOpacity disabled={!hasPermission}>
      <Text>Editar</Text>
    </TouchableOpacity>
  )}
</ProtectedAction>

// Múltiples permisos (requiere al menos uno)
<ProtectedAction permission={['users_edit', 'users_delete']}>
  <View>Acciones disponibles</View>
</ProtectedAction>

// Múltiples permisos (requiere todos)
<ProtectedAction permission={['admin', 'super_user']} requireAll>
  <View>Panel de Admin</View>
</ProtectedAction>
```

---

## 🎯 Cómo Implementar Permisos en una Pantalla

### Paso 1: Importar las dependencias

```javascript
import { usePermissions } from '@/hooks/use-permissions';
import { ProtectedAction } from '@/components/protected-action';
```

### Paso 2: Usar el hook en el componente

```javascript
export default function MiPantalla() {
  const { can, canAny } = usePermissions();
  
  // ... resto del código
}
```

### Paso 3: Proteger acciones

```jsx
// Ejemplo: Proteger botón de crear
<ProtectedAction permission="mi_modulo_create">
  <TouchableOpacity onPress={handleCreate}>
    <Text>Crear</Text>
  </TouchableOpacity>
</ProtectedAction>

// Ejemplo: Proteger botón de editar
<ProtectedAction permission={['mi_modulo_edit', 'mi_modulo_update']}>
  <TouchableOpacity onPress={() => handleEdit(item)}>
    <Feather name="edit-3" size={18} />
  </TouchableOpacity>
</ProtectedAction>

// Ejemplo: Proteger botón de eliminar
<ProtectedAction permission="mi_modulo_delete">
  <TouchableOpacity onPress={() => handleDelete(item)}>
    <Feather name="trash-2" size={18} />
  </TouchableOpacity>
</ProtectedAction>
```

### Paso 4: Validación en funciones (opcional)

```javascript
const handleEdit = (item) => {
  // Verificar permiso antes de ejecutar
  if (!can('mi_modulo_edit')) {
    Alert.alert('Sin permisos', 'No tienes permiso para editar');
    return;
  }
  
  // Continuar con la edición
  // ...
};
```

---

## 📝 Nomenclatura de Permisos

Los permisos siguen un patrón estándar:

| Patrón | Ejemplo | Descripción |
|--------|---------|-------------|
| `{módulo}` | `dashboard` | Acceso a ver el módulo |
| `{módulo}_create` | `users_create` | Crear elementos |
| `{módulo}_edit` | `users_edit` | Editar elementos |
| `{módulo}_update` | `users_update` | Actualizar elementos |
| `{módulo}_delete` | `users_delete` | Eliminar elementos |
| `{módulo}_show` | `users_show` | Ver detalles |

---


## 🔄 Flujo de Trabajo

1. **Login**: El backend devuelve los permisos del usuario
2. **Storage**: Se almacenan en `AuthContext` y `AsyncStorage`
3. **Menú**: El `_layout.jsx` filtra opciones según permisos
4. **Pantallas**: Usan `usePermissions` y `ProtectedAction`
5. **Acciones**: Validan antes de ejecutar operaciones críticas

---

## 🛠️ Aplicar a Otras Pantallas

Para aplicar permisos a cualquier pantalla de configuración:

1. Importa las dependencias
2. Usa el hook `usePermissions`
3. Envuelve botones con `ProtectedAction`
4. Usa los nombres de permisos de la documentación del API

**Ejemplo plantilla:**

```jsx
import { usePermissions } from '@/hooks/use-permissions';
import { ProtectedAction } from '@/components/protected-action';

export default function MiConfiguracion() {
  const { can } = usePermissions();
  
  return (
    <View>
      {/* Botón guardar */}
      <ProtectedAction permission="setting_mi_modulo">
        <TouchableOpacity onPress={handleSave}>
          <Text>Guardar</Text>
        </TouchableOpacity>
      </ProtectedAction>
    </View>
  );
}
```

---
