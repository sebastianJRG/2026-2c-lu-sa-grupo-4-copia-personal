import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ToastProvider } from "../context/ToastContext";

/**
 * Renderiza una pantalla con router y toasts.
 * La identidad se controla mockeando ../hooks/useIdentidad en cada test.
 */
export function renderPantalla(ui, { ruta = "/", path = "*" } = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <ToastProvider>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );
}

export const identidadColectivo = (perfilId = "col1") => ({
  rol: "COLECTIVO", perfilId, cargando: false, esColectivo: true, esPersona: false,
});

export const identidadPersona = (perfilId = "per1") => ({
  rol: "PERSONA_COLABORADORA", perfilId, cargando: false, esColectivo: false, esPersona: true,
});

export const sinIdentidad = () => ({
  rol: null, perfilId: null, cargando: false, esColectivo: false, esPersona: false,
});
