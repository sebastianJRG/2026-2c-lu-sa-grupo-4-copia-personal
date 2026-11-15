import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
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
import { AvanceProyectoPage } from "./features/AvanceProyectoPage";
import { DetalleProyectoPage } from "./features/DetalleProyectoPage";
import { MisProyectosPage } from "./features/MisProyectosPage";
import { FormularioProyectoPage } from "./features/FormularioProyectoPage";
import { BuscarProyectosPage } from "./features/busqueda/BuscarProyectosPage";
import { BuscarColaboradorasPage } from "./features/busqueda/BuscarColaboradorasPage";
import { PerfilColaboradoraPage } from "./features/colaboradora/PerfilColaboradoraPage";
import { MisPostulacionesPage } from "./features/postulaciones/MisPostulacionesPage";
import { PostulacionesRecibidasPage } from "./features/postulaciones/PostulacionesRecibidasPage";
import { MensajesPage } from "./features/mensajes/MensajesPage";
import { registrarNavegador } from "./utils/navegacion";
import { GestionHitosPage } from "./features/GestionHitosPage";

// apiCliente.js (fuera de React) necesita poder navegar a /login cuando se
// vence la sesión; useNavigate() solo existe acá adentro, así que lo registra
// una vez al montar.
function RegistrarNavegacion() {
  const navigate = useNavigate();
  useEffect(() => {
    registrarNavegador(navigate);
  }, [navigate]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <RegistrarNavegacion />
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
              <Route path="/buscar-proyectos" element={<BuscarProyectosPage />} />
              <Route path="/buscar-colaboradoras" element={<BuscarColaboradorasPage />} />
              <Route path="/colaboradora" element={<PerfilColaboradoraPage />} />
              <Route path="/mis-postulaciones" element={<MisPostulacionesPage />} />
              <Route path="/postulaciones" element={<PostulacionesRecibidasPage />} />
              <Route path="/mensajes" element={<MensajesPage />} />
              <Route path="/mis-proyectos" element={<MisProyectosPage />} />
              <Route path="/proyecto/nuevo" element={<FormularioProyectoPage modo="crear" />}/>
              <Route path="/proyecto/editar" element={<FormularioProyectoPage modo="editar" />}/>
              <Route path="/proyecto" element={<DetalleProyectoPage />} />
              <Route path="/proyecto/avance" element={<AvanceProyectoPage />} />
              <Route path="/proyecto/hitos" element={<GestionHitosPage />}/>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
