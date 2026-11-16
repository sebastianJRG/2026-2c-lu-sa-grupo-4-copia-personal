import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { personaColaboradoraService } from "../../api/personaColaboradoraService";
import { catalogoService } from "../../api/catalogoService";
import { useIdentidad } from "../../hooks/useIdentidad";
import { identidadColectivo, identidadPersona, renderPantalla } from "../../test/utils";
import { BuscarProyectosPage } from "./BuscarProyectosPage";

jest.mock("../../hooks/useIdentidad", () => ({ useIdentidad: jest.fn() }));
jest.mock("../../api/personaColaboradoraService", () => ({ personaColaboradoraService: { proyectosCompatibles: jest.fn() } }));
jest.mock("../../api/catalogoService", () => ({ catalogoService: { habilidades: jest.fn() } }));

const hab = (codigo) => ({ id: `h-${codigo}`, codigo, titulo: `Título ${codigo}` });
const proyecto = (id, titulo, requeridas) => ({
  id,
  titulo,
  descripcion: "desc",
  estado: "PUBLICADO",
  busquedaAbierta: true,
  colectivo: { id: "c1", nombre: "Cooperativa La Huella" },
  perfilesCompatibles: [
    { id: `perf-${id}`, nombre: "Perfil", unidadCompromiso: "HORAS_SEMANALES", cantidadHoras: 4, modalidadesColaboracion: ["GRATUITA"], habilidadesRequeridas: requeridas.map(hab), habilidadesOpcionales: [] },
  ],
});

const web = proyecto("p1", "Web del comedor", ["REACT"]);
const api = proyecto("p2", "API de turnos", ["NODE"]);

beforeEach(() => {
  useIdentidad.mockReturnValue(identidadPersona("per1"));
  catalogoService.habilidades.mockResolvedValue([hab("REACT"), hab("NODE"), hab("PYTHON")]);
});

test("muestra los proyectos compatibles de la persona", async () => {
  personaColaboradoraService.proyectosCompatibles.mockResolvedValue([web, api]);
  renderPantalla(<BuscarProyectosPage />);

  expect(screen.getByText("Cargando proyectos…")).toBeInTheDocument();
  expect(await screen.findByRole("link", { name: "Web del comedor" })).toHaveAttribute("href", "/proyecto?id=p1");
  expect(screen.getByRole("link", { name: "API de turnos" })).toBeInTheDocument();
  expect(screen.getByText("2 proyectos compatibles")).toBeInTheDocument();
  expect(personaColaboradoraService.proyectosCompatibles).toHaveBeenCalledWith("per1");
});

test("filtra por habilidad y ofrece solo las que piden los proyectos", async () => {
  personaColaboradoraService.proyectosCompatibles.mockResolvedValue([web, api]);
  renderPantalla(<BuscarProyectosPage />);

  const filtroNode = await screen.findByRole("button", { name: /NODE/ });
  expect(screen.queryByRole("button", { name: /PYTHON/ })).not.toBeInTheDocument();

  userEvent.click(filtroNode);

  expect(filtroNode).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("link", { name: "API de turnos" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Web del comedor" })).not.toBeInTheDocument();
});

test("al filtrar no muestra proyectos con todos sus perfiles con cupos alcanzados", async () => {
  const lleno = {
    ...api,
    id: "p3",
    titulo: "API sin cupos",
    perfilesCompatibles: [
      {
        ...api.perfilesCompatibles[0],
        limiteColaboraciones: 1,
        colaboracionesAceptadas: 1,
      },
    ],
  };

  personaColaboradoraService.proyectosCompatibles.mockResolvedValue([web, api, lleno]);
  renderPantalla(<BuscarProyectosPage />);

  // Sin filtro, todos aparecen
  expect(await screen.findByRole("link", { name: "Web del comedor" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "API de turnos" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "API sin cupos" })).toBeInTheDocument();

  // Al filtrar por NODE, el que tiene cupos llenos desaparece
  const filtroNode = screen.getByRole("button", { name: /NODE/ });
  userEvent.click(filtroNode);

  expect(screen.getByRole("link", { name: "API de turnos" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "API sin cupos" })).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Web del comedor" })).not.toBeInTheDocument();
});

test("sin proyectos compatibles invita a agregar habilidades", async () => {
  personaColaboradoraService.proyectosCompatibles.mockResolvedValue([]);
  renderPantalla(<BuscarProyectosPage />);

  expect(await screen.findByText("Todavía no hay proyectos para vos")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Agregar habilidades" })).toHaveAttribute("href", "/colaboradora/editar");
});

test("si falla la carga muestra el error y permite reintentar", async () => {
  personaColaboradoraService.proyectosCompatibles
    .mockRejectedValueOnce(new Error("No pudimos conectarnos con el servidor."))
    .mockResolvedValueOnce([web]);
  renderPantalla(<BuscarProyectosPage />);

  expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos cargar los proyectos");
  userEvent.click(screen.getByRole("button", { name: "Reintentar" }));

  expect(await screen.findByRole("link", { name: "Web del comedor" })).toBeInTheDocument();
  await waitFor(() => expect(personaColaboradoraService.proyectosCompatibles).toHaveBeenCalledTimes(2));
});

test("un colectivo no puede usar la pantalla", () => {
  useIdentidad.mockReturnValue(identidadColectivo());
  renderPantalla(<BuscarProyectosPage />);

  expect(screen.getByText("Página no encontrada")).toBeInTheDocument();
  expect(personaColaboradoraService.proyectosCompatibles).not.toHaveBeenCalled();
});
