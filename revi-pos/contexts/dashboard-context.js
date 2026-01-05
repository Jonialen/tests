import { createContext, useContext, useState, useEffect, useCallback } from 'react';

/**
 * Dashboard Context
 * Maneja el estado compartido del dashboard, incluyendo el rango de fechas
 */
const DashboardContext = createContext(undefined);

/**
 * Dashboard Provider Component
 */
export function DashboardProvider({ children }) {
  const [dateRange, setDateRange] = useState({
    first_date: null,
    last_date: null,
  });

  /**
   * Inicializar con el rango de fechas del mes actual
   */
  useEffect(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    setDateRange({
      first_date: startOfMonth,
      last_date: endOfMonth,
    });
  }, []);

  /**
   * Actualizar el rango de fechas
   */
  const updateDateRange = useCallback((startDate, endDate) => {
    setDateRange({
      first_date: startDate,
      last_date: endDate,
    });
  }, []);

  const value = {
    dateRange,
    updateDateRange,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

/**
 * Hook para usar el contexto del dashboard
 */
export function useDashboard() {
  const context = useContext(DashboardContext);

  if (context === undefined) {
    throw new Error('useDashboard debe usarse dentro de un DashboardProvider');
  }

  return context;
}
