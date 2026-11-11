import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { Layout } from "./components/Layout";
import { RutaPrivada } from "./components/RutaPrivada";
import { HomePage } from "./features/home/HomePage";
import { LoginPage } from "./features/auth/LoginPage";
import { RegistroPage } from "./features/auth/RegistroPage";
import { ColectivoRegistroPage } from "./features/colectivo/ColectivoRegistroPage";
import { ColectivoEdicionPage } from "./features/colectivo/ColectivoEdicionPage";
import { ColaboradoraRegistroPage } from "./features/colaboradora/ColaboradoraRegistroPage";
import { ColaboradoraEdicionPage } from "./features/colaboradora/ColaboradoraEdicionPage";
import { NotFoundPage } from "./features/NotFoundPage";
import { ROLES } from "./utils/formato";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="registro" element={<RegistroPage />} />
              <Route path="colectivo/registro" element={<ColectivoRegistroPage />} />
              <Route
                path="colectivo/editar"
                element={
                  <RutaPrivada rol={ROLES.COLECTIVO}>
                    <ColectivoEdicionPage />
                  </RutaPrivada>
                }
              />
              <Route path="colaboradora/registro" element={<ColaboradoraRegistroPage />} />
              <Route
                path="colaboradora/editar"
                element={
                  <RutaPrivada rol={ROLES.PERSONA_COLABORADORA}>
                    <ColaboradoraEdicionPage />
                  </RutaPrivada>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
