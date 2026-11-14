import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { perfilService } from "../../api/perfilService";
import { notificacionService } from "../../api/notificacionService";
import { ErrorApi } from "../../api/apiCliente";
import { useIdentidad } from "../../hooks/useIdentidad";
import { identidadColectivo, identidadPersona, renderPantalla } from "../../test/utils";
import { BuscarColaboradorasPage } from "./BuscarColaboradorasPage";

jest.mock("../../hooks/useIdentidad", () => ({ useIdentidad: jest.fn() }));
jest.mock("../../api/perfilService", () => ({ perfilService: { obtener: jest.fn(), colaboradoresCompatibles: jest.fn() } }));
jest.mock("../../api/notificacionService", () => ({ notificacionService: { enviar: jest.fn() } }));
jest.mock("../../api/apiCliente", () => {
  class ErrorApi extends Error {
    constructor(mensaje, status) {
      super(mensaje);
      this.status = status;
    }
  }
  return { ErrorApi };
});

const lucia = {
  id: "p1", nombreFantasia: null, nombre: "Lucía", apellido: "Ferreyra", presentacion: "Backend",
  aceptaMensajeriaInterna: true, habilidades: [{ id: "h1", codigo: "NODE", titulo: "Node" }],
};
const tomas = {
  id: "p2", nombreFantasia: "tomi.dev", nombre: "Tomás", apellido: "Ruiz", presentacion: "",
  aceptaMensajeriaInterna: false, habilidades: [],
};

const abrir = () => renderPantalla(<BuscarColaboradorasPage />, { ruta: "/buscar-colaboradoras?perfilId=perf1" });

beforeEach(() => {
  useIdentidad.mockReturnValue(identidadColectivo("col1"));
  perfilService.obtener.mockResolvedValue({ id: "perf1", nombre: "Backend", habilidadesRequeridas: [{ id: "h1", codigo: "NODE", titulo: "Node" }] });
  perfilService.colaboradoresCompatibles.mockResolvedValue([lucia, tomas]);
});

test("lista las personas compatibles con el perfil", async () => {
  abrir();
  expect(await screen.findByRole("link", { name: "Lucía Ferreyra" })).toHaveAttribute("href", "/colaboradora?id=p1");
  expect(screen.getByRole("link", { name: "tomi.dev" })).toBeInTheDocument();
  expect(screen.getByText("2 personas compatibles")).toBeInTheDocument();
  expect(screen.getByText(/que pide el perfil Backend/)).toBeInTheDocument();
  expect(perfilService.colaboradoresCompatibles).toHaveBeenCalledWith("perf1");
});

test("Contactar solo aparece si la persona acepta mensajes internos", async () => {
  abrir();
  const filaTomas = (await screen.findByRole("link", { name: "tomi.dev" })).closest("li");
  const filaLucia = screen.getByRole("link", { name: "Lucía Ferreyra" }).closest("li");

  expect(within(filaLucia).getByRole("button", { name: "Contactar" })).toBeInTheDocument();
  expect(within(filaTomas).queryByRole("button", { name: "Contactar" })).not.toBeInTheDocument();
  expect(within(filaTomas).getByText("No recibe mensajes por la plataforma")).toBeInTheDocument();
});

test("envía el mensaje y confirma con un toast", async () => {
  notificacionService.enviar.mockResolvedValue({ id: "n1" });
  abrir();
  userEvent.click(await screen.findByRole("button", { name: "Contactar" }));
  userEvent.type(screen.getByLabelText("Mensaje para Lucía Ferreyra"), "  Hola Lucía  ");
  userEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

  expect(await screen.findByText("Mensaje enviado a Lucía Ferreyra")).toBeInTheDocument();
  expect(notificacionService.enviar).toHaveBeenCalledWith({
    personaColaboradoraId: "p1", colectivoId: "col1", perfilId: "perf1", contenido: "Hola Lucía",
  });
  expect(screen.queryByLabelText("Mensaje para Lucía Ferreyra")).not.toBeInTheDocument();
});

test("no envía un mensaje vacío", async () => {
  abrir();
  userEvent.click(await screen.findByRole("button", { name: "Contactar" }));
  userEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

  expect(screen.getByText("Escribí el mensaje que querés mandarle a Lucía Ferreyra")).toBeInTheDocument();
  expect(notificacionService.enviar).not.toHaveBeenCalled();
});

test("muestra en el campo el error que devuelve el back", async () => {
  notificacionService.enviar.mockRejectedValue(new ErrorApi("La persona no acepta mensajes", 422));
  abrir();
  userEvent.click(await screen.findByRole("button", { name: "Contactar" }));
  userEvent.type(screen.getByLabelText("Mensaje para Lucía Ferreyra"), "Hola");
  userEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

  expect(await screen.findByText("La persona no acepta mensajes")).toBeInTheDocument();
  expect(screen.getByLabelText("Mensaje para Lucía Ferreyra")).toHaveAttribute("aria-invalid", "true");
});

test("Cancelar cierra el formulario sin enviar", async () => {
  abrir();
  userEvent.click(await screen.findByRole("button", { name: "Contactar" }));
  userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

  expect(screen.queryByLabelText("Mensaje para Lucía Ferreyra")).not.toBeInTheDocument();
  expect(notificacionService.enviar).not.toHaveBeenCalled();
});

test("sin personas compatibles lo explica", async () => {
  perfilService.colaboradoresCompatibles.mockResolvedValue([]);
  abrir();
  expect(await screen.findByText("Todavía no hay personas compatibles")).toBeInTheDocument();
});

test("sin perfilId pide elegir un perfil", () => {
  renderPantalla(<BuscarColaboradorasPage />, { ruta: "/buscar-colaboradoras" });
  expect(screen.getByText("Elegí un perfil para buscar colaboradoras")).toBeInTheDocument();
  expect(perfilService.colaboradoresCompatibles).not.toHaveBeenCalled();
});

test("una persona colaboradora no puede usar la pantalla", () => {
  useIdentidad.mockReturnValue(identidadPersona());
  abrir();
  expect(screen.getByText("Esta pantalla es para colectivos")).toBeInTheDocument();
});
