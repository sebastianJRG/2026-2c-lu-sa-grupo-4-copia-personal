import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { colectivoService } from "../../api/colectivoService";
import { postulacionService } from "../../api/postulacionService";
import { useIdentidad } from "../../hooks/useIdentidad";
import { identidadColectivo, identidadPersona, renderPantalla } from "../../test/utils";
import { PostulacionesRecibidasPage } from "./PostulacionesRecibidasPage";

jest.mock("../../hooks/useIdentidad", () => ({ useIdentidad: jest.fn() }));
jest.mock("../../api/colectivoService", () => ({ colectivoService: { postulaciones: jest.fn(), desasociar: jest.fn() } }));
jest.mock("../../api/postulacionService", () => ({ postulacionService: { cambiarEstado: jest.fn() } }));

const web = { id: "py1", titulo: "Web del comedor" };
const turnos = { id: "py2", titulo: "API de turnos" };
const front = { id: "f", nombre: "Frontend", limiteColaboraciones: 2 };
const back = { id: "b", nombre: "Backend", limiteColaboraciones: null };
const persona = (id, nombre, apellido) => ({ id, nombre, apellido, nombreFantasia: null, habilidades: [] });

const post = (id, estado, perfil, proyecto, p, extra = {}) => ({
  id, estado, perfil, proyecto, persona: p, personaColaboradoraId: p.id, esAnonima: false, fechaPostulacion: `2026-11-0${id}T00:00:00Z`, ...extra,
});

const lucia = post("1", "PENDIENTE", front, web, persona("pe1", "Lucía", "Ferreyra"));
const tomas = post("2", "ACEPTADA", front, web, persona("pe2", "Tomás", "Ruiz"));
const ana = post("3", "PENDIENTE", back, turnos, persona("pe3", "Ana", "Gómez"));
const anonima = post("4", "RECHAZADA", back, turnos, persona("pe4", "Sofía", "Paz"), { esAnonima: true });

const fila = (nombre) => screen.getByText(nombre).closest("li");
const abrir = async () => {
  renderPantalla(<PostulacionesRecibidasPage />);
  await screen.findByText("Lucía Ferreyra");
};

beforeEach(() => {
  useIdentidad.mockReturnValue(identidadColectivo("col1"));
  colectivoService.postulaciones.mockResolvedValue([lucia, tomas, ana, anonima]);
});

test("agrupa por perfil y muestra el cupo de cada uno", async () => {
  await abrir();

  expect(colectivoService.postulaciones).toHaveBeenCalledWith("col1");
  expect(screen.getByText("2 postulaciones para revisar")).toBeInTheDocument();
  const frontend = screen.getByRole("region", { name: "Web del comedor · Frontend" });
  expect(within(frontend).getByText("1 de 2 lugares cubiertos")).toBeInTheDocument();
  expect(within(frontend).getByText("Lucía Ferreyra")).toBeInTheDocument();
  const backend = screen.getByRole("region", { name: "API de turnos · Backend" });
  expect(within(backend).getByText("0 aceptadas · sin límite")).toBeInTheDocument();
});

test("respeta el componente del design system para las anónimas", async () => {
  await abrir();
  expect(screen.getByText("Postulación anónima")).toBeInTheDocument();
  expect(screen.queryByText("Sofía Paz")).not.toBeInTheDocument();
});

test("filtra por proyecto, perfil y estado, y permite limpiar", async () => {
  await abrir();

  userEvent.selectOptions(screen.getByLabelText(/Proyecto/), "py2");
  expect(screen.queryByText("Lucía Ferreyra")).not.toBeInTheDocument();
  expect(screen.getByText("Ana Gómez")).toBeInTheDocument();
  expect(within(screen.getByLabelText(/Perfil/)).queryByRole("option", { name: "Frontend" })).not.toBeInTheDocument();

  userEvent.selectOptions(screen.getByLabelText(/Estado/), "ACEPTADA");
  expect(screen.getByText("Ninguna postulación coincide con los filtros")).toBeInTheDocument();

  userEvent.click(screen.getByRole("button", { name: "Limpiar filtros" }));
  expect(screen.getByText("Lucía Ferreyra")).toBeInTheDocument();
});

test("aceptar actualiza la fila, el cupo y avisa", async () => {
  postulacionService.cambiarEstado.mockResolvedValue({ ...lucia, estado: "ACEPTADA" });
  await abrir();

  userEvent.click(screen.getByRole("button", { name: "Aceptar a Lucía Ferreyra" }));

  expect(await screen.findByText("Aceptaste a Lucía Ferreyra")).toBeInTheDocument();
  expect(postulacionService.cambiarEstado).toHaveBeenCalledWith("1", "ACEPTADA");
  expect(within(fila("Lucía Ferreyra")).getByText("Aceptada")).toBeInTheDocument();
  expect(screen.getByText("Cupo completo: 2 de 2")).toBeInTheDocument();
});

test("con el cupo completo, aceptar no llama al back y lo explica", async () => {
  const tercera = post("5", "PENDIENTE", front, web, persona("pe5", "Juan", "Díaz"));
  colectivoService.postulaciones.mockResolvedValue([tercera, tomas, { ...lucia, estado: "ACEPTADA" }]);
  renderPantalla(<PostulacionesRecibidasPage />);

  userEvent.click(await screen.findByRole("button", { name: "Aceptar a Juan Díaz" }));

  expect(screen.getByText("Este perfil ya completó su cupo")).toBeInTheDocument();
  expect(postulacionService.cambiarEstado).not.toHaveBeenCalled();
});

test("si el back rechaza la aceptación, muestra el error en la fila", async () => {
  postulacionService.cambiarEstado.mockRejectedValue(new Error("Se alcanzó el limite de colaboraciones"));
  await abrir();

  userEvent.click(screen.getByRole("button", { name: "Aceptar a Ana Gómez" }));

  expect(await within(fila("Ana Gómez")).findByRole("alert")).toHaveTextContent("Se alcanzó el limite de colaboraciones");
});

test("rechazar pide confirmación en la página", async () => {
  postulacionService.cambiarEstado.mockResolvedValue({ ...ana, estado: "RECHAZADA" });
  await abrir();

  userEvent.click(screen.getByRole("button", { name: "Rechazar a Ana Gómez" }));
  expect(postulacionService.cambiarEstado).not.toHaveBeenCalled();
  const confirmacion = screen.getByText("¿Rechazás la postulación de Ana Gómez?").closest(".g4-confirmacion");
  userEvent.click(within(confirmacion).getByRole("button", { name: "Rechazar" }));

  expect(await screen.findByText("Rechazaste la postulación de Ana Gómez")).toBeInTheDocument();
  expect(postulacionService.cambiarEstado).toHaveBeenCalledWith("3", "RECHAZADA");
  expect(within(fila("Ana Gómez")).getByText("Rechazada")).toBeInTheDocument();
});

test("desasociar a una persona aceptada pide confirmación y la da de baja", async () => {
  colectivoService.desasociar.mockResolvedValue({ estado: "BAJA", fechaBaja: "2026-11-14T00:00:00Z", origenBaja: "COLECTIVO" });
  await abrir();

  expect(within(fila("Lucía Ferreyra")).queryByRole("button", { name: "Desasociar" })).not.toBeInTheDocument();
  userEvent.click(within(fila("Tomás Ruiz")).getByRole("button", { name: "Desasociar" }));
  userEvent.click(within(screen.getByText("¿Desasociás a Tomás Ruiz del perfil?").closest(".g4-confirmacion")).getByRole("button", { name: "Desasociar" }));

  expect(await screen.findByText("Desasociaste a Tomás Ruiz del perfil")).toBeInTheDocument();
  expect(colectivoService.desasociar).toHaveBeenCalledWith("pe2", "2");
  expect(within(fila("Tomás Ruiz")).getByText("Dada de baja")).toBeInTheDocument();
  expect(screen.getByText("0 de 2 lugares cubiertos")).toBeInTheDocument();
});

test("linkea al perfil de cada persona no anónima", async () => {
  await abrir();
  expect(within(fila("Lucía Ferreyra")).getByRole("link", { name: "Ver perfil" })).toHaveAttribute("href", "/colaboradora?id=pe1");
  expect(within(fila("Postulación anónima")).queryByRole("link", { name: "Ver perfil" })).not.toBeInTheDocument();
});

test("sin postulaciones lo explica", async () => {
  colectivoService.postulaciones.mockResolvedValue([]);
  renderPantalla(<PostulacionesRecibidasPage />);
  expect(await screen.findByText("Todavía no hay postulaciones")).toBeInTheDocument();
});

test("una persona colaboradora no puede usar la pantalla", () => {
  useIdentidad.mockReturnValue(identidadPersona());
  renderPantalla(<PostulacionesRecibidasPage />);
  expect(screen.getByText("Esta pantalla es para colectivos")).toBeInTheDocument();
});
