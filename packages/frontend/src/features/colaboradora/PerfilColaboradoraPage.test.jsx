import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { personaColaboradoraService } from "../../api/personaColaboradoraService";
import { useIdentidad } from "../../hooks/useIdentidad";
import { identidadColectivo, identidadPersona, renderPantalla, sinIdentidad } from "../../test/utils";
import { PerfilColaboradoraPage } from "./PerfilColaboradoraPage";

jest.mock("../../hooks/useIdentidad", () => ({ useIdentidad: jest.fn() }));
jest.mock("../../api/personaColaboradoraService", () => ({
  personaColaboradoraService: { obtener: jest.fn(), obtenerContacto: jest.fn() },
}));

const errorApi = (mensaje, status) => Object.assign(new Error(mensaje), { status });

const lucia = {
  id: "p1",
  nombreFantasia: "lu.dev",
  nombre: "Lucía",
  apellido: "Ferreyra",
  pronombres: "SHE/HER",
  presentacion: "Hago backend en Node.",
  cuentas: [{ nombreUsuario: "lu-dev", tipoCuenta: "GITHUB" }],
  habilidades: [{ id: "h1", codigo: "NODE", titulo: "Node.js" }],
};

const abrir = (ruta = "/colaboradora?id=p1") => renderPantalla(<PerfilColaboradoraPage />, { ruta });

beforeEach(() => {
  useIdentidad.mockReturnValue(identidadColectivo("col1"));
  personaColaboradoraService.obtener.mockResolvedValue(lucia);
});

test("muestra los datos públicos de la persona", async () => {
  personaColaboradoraService.obtenerContacto.mockResolvedValue([]);
  abrir();

  expect(await screen.findByRole("heading", { level: 1, name: "lu.dev" })).toBeInTheDocument();
  expect(screen.getByText("Lucía Ferreyra · Ella")).toBeInTheDocument();
  expect(screen.getByText("Hago backend en Node.")).toBeInTheDocument();
  expect(screen.getByText("Node.js")).toBeInTheDocument();
  expect(screen.getByText("lu-dev")).toBeInTheDocument();
  expect(personaColaboradoraService.obtener).toHaveBeenCalledWith("p1");
});

test("un colectivo con postulación aceptada ve los medios de contacto", async () => {
  personaColaboradoraService.obtenerContacto.mockResolvedValue([
    { tipo: "EMAIL", valor: "lu@mail.com" },
    { tipo: "WHATSAPP", valor: "+5491112345678" },
  ]);
  abrir();

  expect(await screen.findByRole("link", { name: "lu@mail.com" })).toHaveAttribute("href", "mailto:lu@mail.com");
  expect(screen.getByText("+5491112345678")).toBeInTheDocument();
  expect(personaColaboradoraService.obtenerContacto).toHaveBeenCalledWith("p1", "col1");
});

test("el 403 se explica como un aviso, no como un error", async () => {
  personaColaboradoraService.obtenerContacto.mockRejectedValue(errorApi("Solo los colectivos con una postulación aceptada…", 403));
  abrir();

  expect(await screen.findByText("Todavía no podés ver sus datos de contacto")).toBeInTheDocument();
  expect(screen.getByText(/cuando aceptes una postulación de lu.dev/)).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("otro error al cargar el contacto permite reintentar", async () => {
  personaColaboradoraService.obtenerContacto
    .mockRejectedValueOnce(errorApi("Algo falló de nuestro lado.", 500))
    .mockResolvedValueOnce([{ tipo: "SMS", valor: "1122334455" }]);
  abrir();

  expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos cargar los datos de contacto");
  userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
  expect(await screen.findByText("1122334455")).toBeInTheDocument();
});

test.each([
  ["una persona colaboradora", identidadPersona],
  ["alguien sin sesión", sinIdentidad],
])("%s no pide el contacto y ve por qué", async (_, identidad) => {
  useIdentidad.mockReturnValue(identidad());
  abrir();

  expect(await screen.findByText("Datos de contacto reservados")).toBeInTheDocument();
  expect(personaColaboradoraService.obtenerContacto).not.toHaveBeenCalled();
});

test("si la persona no existe muestra la página no encontrada", async () => {
  personaColaboradoraService.obtener.mockRejectedValue(errorApi("no existe", 404));
  abrir();
  expect(await screen.findByText("Página no encontrada")).toBeInTheDocument();
});

test("sin id muestra la página no encontrada", () => {
  abrir("/colaboradora");
  expect(screen.getByText("Página no encontrada")).toBeInTheDocument();
  expect(personaColaboradoraService.obtener).not.toHaveBeenCalled();
});
