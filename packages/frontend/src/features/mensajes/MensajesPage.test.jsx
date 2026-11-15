import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { notificacionService } from "../../api/notificacionService";
import { useIdentidad } from "../../hooks/useIdentidad";
import { identidadColectivo, identidadPersona, renderPantalla, sinIdentidad } from "../../test/utils";
import { MensajesPage } from "./MensajesPage";

jest.mock("../../hooks/useIdentidad", () => ({ useIdentidad: jest.fn() }));
jest.mock("../../api/notificacionService", () => ({ notificacionService: { listar: jest.fn() } }));

const conPerfil = {
  id: "n1",
  fecha: "2026-11-12T15:00:00Z",
  contenido: "Hola Lucía\nte escribimos por el perfil Frontend",
  colectivo: { id: "col1", nombre: "Cooperativa La Huella" },
  personaColaboradora: { id: "p1", nombreFantasia: "lu.dev", nombre: "Lucía", apellido: "Ferreyra" },
  perfil: { id: "perf1", nombre: "Frontend", proyecto: { id: "py1", titulo: "Web del comedor" } },
  mediosExternosUtilizados: [{ tipo: "EMAIL", valor: "lu@mail.com" }],
};
const sinPerfil = {
  id: "n2",
  fecha: "2026-11-10T15:00:00Z",
  contenido: "Hola Ana",
  colectivo: { id: "col1", nombre: "Cooperativa La Huella" },
  personaColaboradora: { id: "p2", nombreFantasia: null, nombre: "Ana", apellido: "Gómez" },
  perfil: null,
  mediosExternosUtilizados: [],
};

test("una persona ve los mensajes que recibió", async () => {
  useIdentidad.mockReturnValue(identidadPersona("p1"));
  notificacionService.listar.mockResolvedValue([conPerfil]);
  renderPantalla(<MensajesPage />);

  expect(screen.getByRole("heading", { level: 1, name: "Mensajes recibidos" })).toBeInTheDocument();
  expect(await screen.findByRole("heading", { level: 2, name: "Cooperativa La Huella" })).toBeInTheDocument();
  expect(screen.getByText("Perfil: Frontend · Web del comedor · 12/11/2026")).toBeInTheDocument();
  expect(screen.getByText("También llegó por Email")).toBeInTheDocument();
  expect(screen.getByText("1 mensaje")).toBeInTheDocument();
  expect(notificacionService.listar).toHaveBeenCalledWith({ personaColaboradoraId: "p1" });
});

test("respeta los saltos de línea del mensaje", async () => {
  useIdentidad.mockReturnValue(identidadPersona("p1"));
  notificacionService.listar.mockResolvedValue([conPerfil]);
  renderPantalla(<MensajesPage />);

  const texto = await screen.findByText(/te escribimos por el perfil Frontend/);
  expect(texto.textContent).toBe("Hola Lucía\nte escribimos por el perfil Frontend");
  expect(texto).toHaveClass("g4-mensaje-texto");
});

test("un colectivo ve los mensajes que envió, con link a cada destinataria", async () => {
  useIdentidad.mockReturnValue(identidadColectivo("col1"));
  notificacionService.listar.mockResolvedValue([conPerfil, sinPerfil]);
  renderPantalla(<MensajesPage />);

  expect(screen.getByRole("heading", { level: 1, name: "Mensajes enviados" })).toBeInTheDocument();
  expect(await screen.findByRole("link", { name: "lu.dev" })).toHaveAttribute("href", "/colaboradora?id=p1");
  expect(screen.getByRole("link", { name: "Ana Gómez" })).toHaveAttribute("href", "/colaboradora?id=p2");
  expect(screen.getByText("10/11/2026")).toBeInTheDocument();
  expect(screen.getByText("2 mensajes")).toBeInTheDocument();
  expect(notificacionService.listar).toHaveBeenCalledWith({ colectivoId: "col1" });
});

test("una persona sin mensajes ve qué va a aparecer", async () => {
  useIdentidad.mockReturnValue(identidadPersona("p1"));
  notificacionService.listar.mockResolvedValue([]);
  renderPantalla(<MensajesPage />);

  expect(await screen.findByText("Todavía no recibiste mensajes")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Ir a mis proyectos" })).not.toBeInTheDocument();
});

test("un colectivo sin mensajes puede ir a sus proyectos", async () => {
  useIdentidad.mockReturnValue(identidadColectivo("col1"));
  notificacionService.listar.mockResolvedValue([]);
  renderPantalla(<MensajesPage />);

  expect(await screen.findByText("Todavía no enviaste mensajes")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ir a mis proyectos" })).toHaveAttribute("href", "/mis-proyectos");
});

test("si falla la carga permite reintentar", async () => {
  useIdentidad.mockReturnValue(identidadPersona("p1"));
  notificacionService.listar.mockRejectedValueOnce(new Error("sin conexión")).mockResolvedValueOnce([conPerfil]);
  renderPantalla(<MensajesPage />);

  expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos cargar los mensajes");
  userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
  expect(await screen.findByRole("heading", { level: 2, name: "Cooperativa La Huella" })).toBeInTheDocument();
});

test("sin sesión explica la pantalla y no llama a la API", () => {
  useIdentidad.mockReturnValue(sinIdentidad());
  renderPantalla(<MensajesPage />);

  expect(screen.getByText("Ingresá para ver tus mensajes")).toBeInTheDocument();
  expect(notificacionService.listar).not.toHaveBeenCalled();
});
