import { useCallback, useState } from "react";
import { useToast } from "../../context/ToastContext";

/**
 * Estado de una acción sobre una postulación (aceptar, rechazar, dar de baja) con confirmación inline.
 * `cambios` guarda la versión actualizada que devolvió el back, para no recargar toda la lista.
 */
export function useAccionPostulacion() {
  const { mostrar } = useToast();
  const [pendiente, setPendiente] = useState(null); // { id, tipo }
  const [ejecutando, setEjecutando] = useState(false);
  const [error, setError] = useState(null);
  const [errorId, setErrorId] = useState(null);
  const [cambios, setCambios] = useState({});

  const pedir = useCallback((id, tipo) => {
    setPendiente({ id, tipo });
    setError(null);
  }, []);

  const cancelar = useCallback(() => {
    setPendiente(null);
    setError(null);
  }, []);

  const ejecutar = useCallback(
    async (id, accion, mensajeExito) => {
      setEjecutando(true);
      setError(null);
      setErrorId(null);
      try {
        const actualizada = await accion();
        setCambios((actual) => ({ ...actual, [id]: actualizada }));
        setPendiente(null);
        mostrar(mensajeExito);
      } catch (err) {
        setError(err.message);
        setErrorId(id);
      } finally {
        setEjecutando(false);
      }
    },
    [mostrar],
  );

  const aplicar = useCallback((postulacion) => ({ ...postulacion, ...(cambios[postulacion.id] ?? {}) }), [cambios]);

  return { pendiente, ejecutando, error, errorId, pedir, cancelar, ejecutar, aplicar };
}
