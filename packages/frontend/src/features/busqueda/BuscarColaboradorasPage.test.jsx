import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { perfilService } from "../../api/perfilService";
import { notificacionService } from "../../api/notificacionService";
import { proyectoService } from "../../api/proyectoService";
import { ErrorApi } from "../../api/apiCliente";
import { useIdentidad } from "../../hooks/useIdentidad";
import { identidadColectivo, identidadPersona, renderPantalla } from "../../test/utils";
import { BuscarColaboradorasPage, opcionesDePerfiles } from "./BuscarColaboradorasPage";

jest.mock("../../hooks/useIdentidad", () => ({ useIdentidad: jest.fn() }));
jest.mock("../../api/perfilService", () => ({ perfilService: { obtener: jest.fn(), colaboradoresCompatibles: jest.fn() } }));
jest.mock("../../api/proyectoService", () => ({ proyectoService: { listarPorColectivo: jest.fn() } }));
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

const proyectos = [
  { id: "pr1", titulo: "Huerta", estado: "PUBLICADO", perfiles: [{ id: "perf1", nombre: "Backend" }, { id: "perf2", nombre: "Diseño" }] },
  { id: "pr2", titulo: "Archivo", estado: "CERRADO", perfiles: [{ id: "perf3", nombre: "Docs" }] },
];

const abrir = () => renderPantalla(<BuscarColaboradorasPage />, { ruta: "/buscar-colaboradoras?perfilId=perf1" });

beforeEach(() => {
  useIdentidad.mockReturnValue(identidadColectivo("col1"));
  perfilService.obtener.mockResolvedValue({ id: "perf1", nombre: "Backend", habilidadesRequeridas: [{ id: "h1", codigo: "NODE", titulo: "Node" }] });
  perfilService.colaboradoresCompatibles.mockResolvedValue([lucia, tomas]);
  proyectoService.listarPorColectivo.mockResolvedValue(proyectos);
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

test("opcionesDePerfiles arma 'Perfil - Proyecto' y excluye proyectos cerrados", () => {
  expect(opcionesDePerfiles(proyectos)).toEqual([
    { id: "perf1", label: "Backend - Huerta" },
    { id: "perf2", label: "Diseño - Huerta" },
  ]);
  expect(opcionesDePerfiles(null)).toEqual([]);
});

test("sin perfilId muestra el filtro con los perfiles del colectivo y no busca", async () => {
  renderPantalla(<BuscarColaboradorasPage />, { ruta: "/buscar-colaboradoras" });

  const select = await screen.findByLabelText("Perfil");
  expect(within(select).getByRole("option", { name: "Backend - Huerta" })).toBeInTheDocument();
  expect(within(select).getByRole("option", { name: "Diseño - Huerta" })).toBeInTheDocument();
  expect(within(select).queryByRole("option", { name: "Docs - Archivo" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Buscar" })).toBeDisabled();
  expect(proyectoService.listarPorColectivo).toHaveBeenCalledWith("col1");
  expect(perfilService.colaboradoresCompatibles).not.toHaveBeenCalled();
});

test("al elegir un perfil y buscar, lista las personas compatibles", async () => {
  renderPantalla(<BuscarColaboradorasPage />, { ruta: "/buscar-colaboradoras" });

  userEvent.selectOptions(await screen.findByLabelText("Perfil"), "perf2");
  const buscar = screen.getByRole("button", { name: "Buscar" });
  expect(buscar).toBeEnabled();
  userEvent.click(buscar);

  expect(await screen.findByRole("link", { name: "Lucía Ferreyra" })).toBeInTheDocument();
  expect(perfilService.colaboradoresCompatibles).toHaveBeenCalledWith("perf2");
});

test("con perfilId en la URL el filtro arranca con ese perfil elegido", async () => {
  abrir();
  expect(await screen.findByLabelText("Perfil")).toHaveValue("perf1");
});

test("si el colectivo no tiene perfiles abiertos lo explica", async () => {
  proyectoService.listarPorColectivo.mockResolvedValue([proyectos[1]]);
  renderPantalla(<BuscarColaboradorasPage />, { ruta: "/buscar-colaboradoras" });
  expect(await screen.findByText("Todavía no tenés perfiles para cubrir")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ir a mis proyectos" })).toHaveAttribute("href", "/mis-proyectos");
});

test("una persona colaboradora no puede usar la pantalla", () => {
  useIdentidad.mockReturnValue(identidadPersona());
  abrir();
  expect(screen.getByText("Esta pantalla es para colectivos")).toBeInTheDocument();
});
