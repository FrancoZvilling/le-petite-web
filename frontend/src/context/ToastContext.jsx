import { useCallback, useEffect, useRef, useState } from 'react';
import { SolidHeartIcon } from '../components/common/Doodles';
import { ToastContext } from './toastStore';

export function ToastProvider({ children }) {
  const [toastState, setToastState] = useState({ visible: false, message: '' });
  const timerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToastState({ visible: true, message });
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setToastState((prev) => ({ ...prev, visible: false }));
    }, 2300);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={`toast ${toastState.visible ? 'on' : ''}`} role="status" aria-live="polite">
        <SolidHeartIcon />
        <span>{toastState.message}</span>
      </div>
    </ToastContext.Provider>
  );
}
