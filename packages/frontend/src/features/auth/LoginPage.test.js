import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import { authService } from "../../api/authService";
import { LoginPage } from "./LoginPage";

jest.mock("../../api/apiCliente", () => ({
  usarMocks: false,
  ErrorApi: class ErrorApi extends Error {},
}));

jest.mock("../../api/authService", () => ({
  authService: { login: jest.fn(), yo: jest.fn() },
}));

function renderizar() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<p>Inicio</p>} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function completarYEnviar() {
  await userEvent.type(screen.getByLabelText("Nombre de usuario"), "persona1");
  await userEvent.type(screen.getByLabelText("Contraseña"), "incorrecta");
  await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
}

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
});

test("muestra los errores de validación sin llamar al backend", async () => {
  renderizar();
  await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
  expect(screen.getByText("Ingresá tu nombre de usuario")).toBeInTheDocument();
  expect(screen.getByText("Ingresá tu contraseña")).toBeInTheDocument();
  expect(authService.login).not.toHaveBeenCalled();
});

test("deshabilita el botón mientras espera y muestra el error de credenciales", async () => {
  let rechazar;
  authService.login.mockImplementation(
    () =>
      new Promise((_, reject) => {
        rechazar = reject;
      }),
  );
  renderizar();
  await completarYEnviar();

  const boton = screen.getByRole("button", { name: "Ingresando" });
  expect(boton).toBeDisabled();
  expect(boton).toHaveAttribute("aria-busy", "true");

  const error = new Error("Nombre de usuario o contraseña incorrectos");
  error.status = 401;
  rechazar(error);

  expect(await screen.findByRole("alert")).toHaveTextContent("El nombre de usuario o la contraseña no coinciden");
  expect(screen.getByRole("button", { name: "Ingresar" })).toBeEnabled();
});

test("con credenciales válidas inicia sesión y vuelve al inicio", async () => {
  // authService.login ya guarda los tokens (ver api/sesion.js); acá solo
  // resuelve al usuario, que es lo que necesita AuthContext para su estado.
  authService.login.mockResolvedValue({
    id: "u",
    email: "persona1",
    rol: "PERSONA_COLABORADORA",
    perfil: { nombreFantasia: "riso" },
  });
  renderizar();
  await completarYEnviar();

  await waitFor(() => expect(screen.getByText("Inicio")).toBeInTheDocument());
  expect(authService.login).toHaveBeenCalledWith({ email: "persona1", password: "incorrecta" });
});
