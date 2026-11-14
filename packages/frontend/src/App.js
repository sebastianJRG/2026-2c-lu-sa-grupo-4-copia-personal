import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { Layout } from "./components/Layout";
import { NotFoundPage } from "./features/NotFoundPage";
import { AvanceProyectoPage } from "./features/AvanceProyectoPage";
import { DetalleProyectoPage } from "./features/DetalleProyectoPage";
import { MisProyectosPage } from "./features/MisProyectosPage";
import { FormularioProyectoPage } from "./features/FormularioProyectoPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route element={<Layout />}>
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
