import { useCallback, useEffect, useState } from "react";

export function useFetch(cargar) {
  const [estado, setEstado] = useState({ data: null, cargando: true, error: null });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    setEstado((previo) => ({ ...previo, cargando: true, error: null }));
    cargar()
      .then((data) => activo && setEstado({ data, cargando: false, error: null }))
      .catch((error) => activo && setEstado({ data: null, cargando: false, error }));
    return () => {
      activo = false;
    };
  }, [cargar, intento]);

  const recargar = useCallback(() => setIntento((n) => n + 1), []);

  return { ...estado, recargar };
}
