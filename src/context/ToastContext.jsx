import React, { createContext, useContext, useState, useCallback } from 'react';
import { Check, Sparkles, AlertCircle, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'success') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 3400);
  }, [removeToast]);

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    info: (msg) => addToast(msg, 'info'),
    error: (msg) => addToast(msg, 'error'),
  };

  return (
    <ToastContext.Provider value={{ toast, ...toast }}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-card toast-${t.type} animate-fade-up`}>
            <div className="toast-icon-wrap">
              {t.type === 'success' && <Check size={16} />}
              {t.type === 'info' && <Sparkles size={16} />}
              {t.type === 'error' && <AlertCircle size={16} />}
            </div>
            <span className="toast-message">{t.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => removeToast(t.id)}
              aria-label="Cerrar notificación"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    const noop = {
      success: () => {},
      info: () => {},
      error: () => {},
    };
    return {
      toast: noop,
      ...noop,
    };
  }
  return ctx;
};
