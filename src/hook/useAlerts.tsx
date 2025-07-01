import { useState, useCallback } from 'react';

export interface Alert {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export const useAlerts = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const addAlert = useCallback((alert: Omit<Alert, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newAlert: Alert = {
      ...alert,
      id,
      duration: alert.duration || 5000,
    };

    setAlerts(prev => [...prev, newAlert]);

    // Auto remove alert after duration
    if (newAlert.duration && newAlert.duration > 0) {
      setTimeout(() => {
        removeAlert(id);
      }, newAlert.duration);
    }

    return id;
  }, []);

  const removeAlert = useCallback((id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  }, []);

  const clearAllAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  // Convenience methods for different alert types
  const showSuccess = useCallback((title: string, message?: string, duration?: number) => {
    return addAlert({ type: 'success', title, message, duration });
  }, [addAlert]);

  const showError = useCallback((title: string, message?: string, duration?: number) => {
    return addAlert({ type: 'error', title, message, duration });
  }, [addAlert]);

  const showWarning = useCallback((title: string, message?: string, duration?: number) => {
    return addAlert({ type: 'warning', title, message, duration });
  }, [addAlert]);

  const showInfo = useCallback((title: string, message?: string, duration?: number) => {
    return addAlert({ type: 'info', title, message, duration });
  }, [addAlert]);

  return {
    alerts,
    addAlert,
    removeAlert,
    clearAllAlerts,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
};

export default useAlerts; 
