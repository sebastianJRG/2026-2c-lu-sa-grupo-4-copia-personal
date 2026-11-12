import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { Layout } from "./components/Layout";
import { NotFoundPage } from "./features/NotFoundPage";
import { AvanceProyectoPage } from "./features/AvanceProyectoPage";
import { DetalleProyectoPage } from "./features/DetalleProyectoPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route element={<Layout />}>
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
