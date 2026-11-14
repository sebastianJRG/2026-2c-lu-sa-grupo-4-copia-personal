import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { Layout } from "./components/Layout";
import { NotFoundPage } from "./features/NotFoundPage";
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

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route element={<Layout />}>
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

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
