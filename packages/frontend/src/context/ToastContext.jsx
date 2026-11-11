import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Toast } from "../components/Toast";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const cerrar = useCallback(() => setToast(null), []);
  const mostrar = useCallback((mensaje, opciones = {}) => {
    setToast({ id: Date.now(), mensaje, tono: opciones.tono ?? "success", accion: opciones.accion });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const temporizador = setTimeout(cerrar, toast.accion ? 10000 : 5000);
    return () => clearTimeout(temporizador);
  }, [toast, cerrar]);

  const valor = useMemo(() => ({ mostrar, cerrar }), [mostrar, cerrar]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div className="g4-toasts">
        {toast ? <Toast key={toast.id} tono={toast.tono} mensaje={toast.mensaje} accion={toast.accion} onCerrar={cerrar} /> : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) throw new Error("useToast tiene que usarse dentro de ToastProvider");
  return contexto;
}
