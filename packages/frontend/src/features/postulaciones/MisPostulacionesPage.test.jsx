import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { postulacionService } from "../../api/postulacionService";
import { personaColaboradoraService } from "../../api/personaColaboradoraService";
import { useIdentidad } from "../../hooks/useIdentidad";
import { identidadColectivo, identidadPersona, renderPantalla } from "../../test/utils";
import { MisPostulacionesPage } from "./MisPostulacionesPage";

jest.mock("../../hooks/useIdentidad", () => ({ useIdentidad: jest.fn() }));
jest.mock("../../api/postulacionService", () => ({ postulacionService: { listarDePersona: jest.fn() } }));
jest.mock("../../api/personaColaboradoraService", () => ({ personaColaboradoraService: { darseDeBaja: jest.fn() } }));

const post = (id, estado, titulo, fecha) => ({
  id, estado, esAnonima: false, fechaPostulacion: fecha,
  perfil: { id: `perf-${id}`, nombre: "Frontend" }, proyecto: { id: `py-${id}`, titulo },
});

const pendiente = post("1", "PENDIENTE", "Web del comedor", "2026-11-10T00:00:00Z");
const aceptada = post("2", "ACEPTADA", "API de turnos", "2026-11-05T00:00:00Z");
const rechazada = post("3", "RECHAZADA", "App de la biblioteca", "2026-11-01T00:00:00Z");

const fila = (titulo) => screen.getByRole("link", { name: titulo }).closest("li");

beforeEach(() => {
  useIdentidad.mockReturnValue(identidadPersona("per1"));
  postulacionService.listarDePersona.mockResolvedValue([rechazada, aceptada, pendiente]);
});

test("lista las postulaciones de la persona, la más reciente primero, con su estado", async () => {
  renderPantalla(<MisPostulacionesPage />);

  await screen.findByRole("link", { name: "Web del comedor" });
  const titulos = screen.getAllByRole("link").map((l) => l.textContent);
  expect(titulos).toEqual(["Web del comedor", "API de turnos", "App de la biblioteca"]);
  expect(within(fila("Web del comedor")).getByText("Pendiente")).toBeInTheDocument();
  expect(within(fila("API de turnos")).getByText("Aceptada")).toBeInTheDocument();
  expect(within(fila("App de la biblioteca")).getByText("Rechazada")).toBeInTheDocument();
  expect(postulacionService.listarDePersona).toHaveBeenCalledWith("per1");
});

test("solo las aceptadas ofrecen darse de baja", async () => {
  renderPantalla(<MisPostulacionesPage />);
  await screen.findByRole("link", { name: "Web del comedor" });

  expect(within(fila("Web del comedor")).queryByRole("button", { name: "Darme de baja" })).not.toBeInTheDocument();
  expect(within(fila("API de turnos")).getByRole("button", { name: "Darme de baja" })).toBeInTheDocument();
  expect(within(fila("App de la biblioteca")).queryByRole("button", { name: "Darme de baja" })).not.toBeInTheDocument();
});

test("cancelar la confirmación no da de baja", async () => {
  renderPantalla(<MisPostulacionesPage />);
  userEvent.click(within(await screen.findByRole("link", { name: "API de turnos" }).then((l) => l.closest("li"))).getByRole("button", { name: "Darme de baja" }));

  expect(screen.getByText("¿Te das de baja de API de turnos?")).toBeInTheDocument();
  userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

  expect(screen.queryByText("¿Te das de baja de API de turnos?")).not.toBeInTheDocument();
  expect(personaColaboradoraService.darseDeBaja).not.toHaveBeenCalled();
});

test("confirmar da de baja, actualiza la fila y avisa con un toast", async () => {
  personaColaboradoraService.darseDeBaja.mockResolvedValue({ estado: "BAJA", fechaBaja: "2026-11-14T00:00:00Z", origenBaja: "PERSONA_COLABORADORA" });
  renderPantalla(<MisPostulacionesPage />);
  userEvent.click(within((await screen.findByRole("link", { name: "API de turnos" })).closest("li")).getByRole("button", { name: "Darme de baja" }));

  const confirmacion = screen.getByText("¿Te das de baja de API de turnos?").closest(".g4-confirmacion");
  userEvent.click(within(confirmacion).getByRole("button", { name: "Darme de baja" }));

  expect(await screen.findByText("Te diste de baja de API de turnos")).toBeInTheDocument();
  expect(personaColaboradoraService.darseDeBaja).toHaveBeenCalledWith("per1", "2");
  expect(within(fila("API de turnos")).getByText("Dada de baja")).toBeInTheDocument();
  expect(within(fila("API de turnos")).queryByRole("button", { name: "Darme de baja" })).not.toBeInTheDocument();
});

test("si el back rechaza la baja, lo explica y deja la confirmación abierta", async () => {
  personaColaboradoraService.darseDeBaja.mockRejectedValue(new Error("Para dar de baja a un colaborador de un proyecto, el estado de su postulacion debe ser ACEPTADA"));
  renderPantalla(<MisPostulacionesPage />);
  userEvent.click(within((await screen.findByRole("link", { name: "API de turnos" })).closest("li")).getByRole("button", { name: "Darme de baja" }));
  const confirmacion = screen.getByText("¿Te das de baja de API de turnos?").closest(".g4-confirmacion");
  userEvent.click(within(confirmacion).getByRole("button", { name: "Darme de baja" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("debe ser ACEPTADA");
  expect(within(fila("API de turnos")).getByText("Aceptada")).toBeInTheDocument();
});

test("sin postulaciones invita a buscar proyectos", async () => {
  postulacionService.listarDePersona.mockResolvedValue([]);
  renderPantalla(<MisPostulacionesPage />);
  expect(await screen.findByText("Todavía no te postulaste")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Buscar proyectos" })).toHaveAttribute("href", "/buscar-proyectos");
});

test("si falla la carga permite reintentar", async () => {
  postulacionService.listarDePersona.mockRejectedValueOnce(new Error("sin conexión")).mockResolvedValueOnce([pendiente]);
  renderPantalla(<MisPostulacionesPage />);
  expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos cargar tus postulaciones");
  userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
  expect(await screen.findByRole("link", { name: "Web del comedor" })).toBeInTheDocument();
});

test("un colectivo no puede usar la pantalla", () => {
  useIdentidad.mockReturnValue(identidadColectivo());
  renderPantalla(<MisPostulacionesPage />);
  expect(screen.getByText("Esta pantalla es para personas colaboradoras")).toBeInTheDocument();
});
