import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { proyectoService } from "../../api/proyectoService";
import { catalogoService } from "../../api/catalogoService";
import { useAuth } from "../../context/AuthContext";
import { renderPantalla } from "../../test/utils";
import { HomePage, perfilTieneCuposCompletos, proyectoTieneCuposCompletos } from "./HomePage";

jest.mock("../../api/proyectoService", () => ({
  proyectoService: { listar: jest.fn() },
}));
jest.mock("../../api/catalogoService", () => ({
  catalogoService: { habilidades: jest.fn() },
}));
jest.mock("../../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

const hab = (codigo) => ({ id: `h-${codigo}`, codigo, titulo: `Título ${codigo}` });

const crearProyecto = ({
  id,
  titulo,
  estado = "PUBLICADO",
  busquedaAbierta = true,
  perfiles = [],
  fechaAlta = "2026-11-01T10:00:00Z",
}) => ({
  id,
  titulo,
  descripcion: `Descripción de ${titulo}`,
  estado,
  busquedaAbierta,
  fechaAlta,
  colectivo: { id: "c1", nombre: "Colectivo Comunitario" },
  perfiles,
});

describe("proyectoTieneCuposCompletos & perfilTieneCuposCompletos", () => {
  test("perfil sin límite no tiene cupos completos", () => {
    expect(perfilTieneCuposCompletos({ limiteColaboraciones: null, colaboracionesAceptadas: 10 })).toBe(false);
    expect(perfilTieneCuposCompletos({ cupos: { ocupados: 10, limite: null } })).toBe(false);
  });

  test("perfil con cupos ocupados igual o mayor al límite tiene cupos completos", () => {
    expect(perfilTieneCuposCompletos({ limiteColaboraciones: 2, colaboracionesAceptadas: 2 })).toBe(true);
    expect(perfilTieneCuposCompletos({ limiteColaboraciones: 2, colaboracionesAceptadas: 3 })).toBe(true);
    expect(perfilTieneCuposCompletos({ cupos: { ocupados: 1, limite: 1 } })).toBe(true);
  });

  test("perfil con cupos ocupados menor al límite no tiene cupos completos", () => {
    expect(perfilTieneCuposCompletos({ limiteColaboraciones: 2, colaboracionesAceptadas: 1 })).toBe(false);
    expect(perfilTieneCuposCompletos({ cupos: { ocupados: 0, limite: 1 } })).toBe(false);
  });

  test("proyecto con todos sus perfiles llenos devuelve true", () => {
    const proy = crearProyecto({
      id: "p1",
      titulo: "Lleno",
      perfiles: [
        { id: "pf1", nombre: "Dev", limiteColaboraciones: 1, colaboracionesAceptadas: 1 },
        { id: "pf2", nombre: "Diseño", limiteColaboraciones: 2, colaboracionesAceptadas: 2 },
      ],
    });
    expect(proyectoTieneCuposCompletos(proy)).toBe(true);
  });

  test("proyecto con al menos un perfil con cupos disponibles devuelve false", () => {
    const proy = crearProyecto({
      id: "p2",
      titulo: "Con cupos",
      perfiles: [
        { id: "pf1", nombre: "Dev", limiteColaboraciones: 1, colaboracionesAceptadas: 1 },
        { id: "pf2", nombre: "Diseño", limiteColaboraciones: 3, colaboracionesAceptadas: 1 },
      ],
    });
    expect(proyectoTieneCuposCompletos(proy)).toBe(false);
  });

  test("proyecto sin perfiles devuelve false", () => {
    const proy = crearProyecto({ id: "p3", titulo: "Sin perfiles", perfiles: [] });
    expect(proyectoTieneCuposCompletos(proy)).toBe(false);
  });
});

describe("HomePage - Búsqueda y filtros de proyectos", () => {
  const proyAbierto = crearProyecto({
    id: "p-abierto",
    titulo: "Proyecto Abierto Con Vacante",
    estado: "PUBLICADO",
    busquedaAbierta: true,
    perfiles: [
      {
        id: "perf-1",
        nombre: "Frontend",
        modalidadesColaboracion: ["GRATUITA"],
        habilidadesRequeridas: [hab("REACT")],
        limiteColaboraciones: 2,
        colaboracionesAceptadas: 1,
      },
    ],
  });

  const proyCuposLlenos = crearProyecto({
    id: "p-lleno",
    titulo: "Proyecto Con Cupos Llenos",
    estado: "PUBLICADO",
    busquedaAbierta: true,
    perfiles: [
      {
        id: "perf-2",
        nombre: "Backend",
        modalidadesColaboracion: ["GRATUITA"],
        habilidadesRequeridas: [hab("REACT"), hab("NODE")],
        limiteColaboraciones: 1,
        colaboracionesAceptadas: 1,
      },
    ],
  });

  const proyCerrado = crearProyecto({
    id: "p-cerrado",
    titulo: "Proyecto Cerrado",
    estado: "CERRADO",
    busquedaAbierta: false,
    perfiles: [
      {
        id: "perf-3",
        nombre: "Fullstack",
        modalidadesColaboracion: ["GRATUITA"],
        habilidadesRequeridas: [hab("REACT")],
        limiteColaboraciones: 2,
        colaboracionesAceptadas: 0,
      },
    ],
  });

  const proyParcial = crearProyecto({
    id: "p-parcial",
    titulo: "Proyecto Parcialmente Lleno",
    estado: "PUBLICADO",
    busquedaAbierta: true,
    perfiles: [
      {
        id: "perf-4",
        nombre: "Frontend",
        modalidadesColaboracion: ["GRATUITA"],
        habilidadesRequeridas: [hab("REACT")],
        limiteColaboraciones: 1,
        colaboracionesAceptadas: 1, // Lleno
      },
      {
        id: "perf-5",
        nombre: "QA",
        modalidadesColaboracion: ["GRATUITA"],
        habilidadesRequeridas: [hab("REACT")],
        limiteColaboraciones: 2,
        colaboracionesAceptadas: 0, // Disponible
      },
    ],
  });

  beforeEach(() => {
    useAuth.mockReturnValue({
      usuario: { id: "u1", rol: "PERSONA_COLABORADORA", perfil: { habilidades: [hab("REACT")] } },
      cargando: false,
    });
    catalogoService.habilidades.mockResolvedValue([hab("REACT"), hab("NODE")]);
  });

  test("sin filtros figuran todos los proyectos: abiertos, cerrados y con cupos alcanzados", async () => {
    proyectoService.listar.mockResolvedValue([proyAbierto, proyCuposLlenos, proyCerrado]);

    renderPantalla(<HomePage />);

    expect(await screen.findByRole("link", { name: "Proyecto Abierto Con Vacante" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Proyecto Con Cupos Llenos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Proyecto Cerrado" })).toBeInTheDocument();

    expect(screen.getByText("Búsqueda abierta")).toBeInTheDocument();
    expect(screen.getByText("Cupos alcanzados")).toBeInTheDocument();
    expect(screen.getByText("Cerrado")).toBeInTheDocument();
  });

  test("al aplicar filtro de habilidad no aparecen cerrados ni proyectos con cupos completos", async () => {
    proyectoService.listar.mockResolvedValue([proyAbierto, proyCuposLlenos, proyCerrado, proyParcial]);

    renderPantalla(<HomePage />);

    expect(await screen.findByRole("link", { name: "Proyecto Abierto Con Vacante" })).toBeInTheDocument();

    const filtroReact = screen.getByRole("button", { name: /REACT/ });
    userEvent.click(filtroReact);

    // Debe mostrar los abiertos que tienen cupos disponibles (proyAbierto y proyParcial)
    expect(screen.getByRole("link", { name: "Proyecto Abierto Con Vacante" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Proyecto Parcialmente Lleno" })).toBeInTheDocument();

    // NO debe mostrar el cerrado ni el que tiene todos sus cupos completos
    expect(screen.queryByRole("link", { name: "Proyecto Con Cupos Llenos" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Proyecto Cerrado" })).not.toBeInTheDocument();
  });

  test("al buscar por texto (q) no aparecen cerrados ni proyectos con cupos completos", async () => {
    proyectoService.listar.mockResolvedValue([proyAbierto, proyCuposLlenos, proyCerrado]);

    renderPantalla(<HomePage />, { ruta: "/?q=Proyecto" });

    expect(await screen.findByRole("link", { name: "Proyecto Abierto Con Vacante" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Proyecto Con Cupos Llenos" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Proyecto Cerrado" })).not.toBeInTheDocument();
  });

  test("al aplicar filtro por modalidad no aparecen cerrados ni con cupos completos", async () => {
    proyectoService.listar.mockResolvedValue([proyAbierto, proyCuposLlenos, proyCerrado]);

    renderPantalla(<HomePage />);

    expect(await screen.findByRole("link", { name: "Proyecto Abierto Con Vacante" })).toBeInTheDocument();

    const selectModalidad = screen.getByLabelText(/Filtrar por modalidad de colaboración:/i);
    userEvent.selectOptions(selectModalidad, "GRATUITA");

    expect(screen.getByRole("link", { name: "Proyecto Abierto Con Vacante" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Proyecto Con Cupos Llenos" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Proyecto Cerrado" })).not.toBeInTheDocument();
  });

  test("al limpiar filtros vuelven a mostrarse todos los proyectos", async () => {
    proyectoService.listar.mockResolvedValue([proyAbierto, proyCuposLlenos, proyCerrado]);

    renderPantalla(<HomePage />);

    const filtroReact = await screen.findByRole("button", { name: /REACT/ });
    userEvent.click(filtroReact);

    expect(screen.getByRole("link", { name: "Proyecto Abierto Con Vacante" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Proyecto Con Cupos Llenos" })).not.toBeInTheDocument();

    const botonLimpiar = screen.getByRole("button", { name: "Limpiar filtros" });
    userEvent.click(botonLimpiar);

    expect(screen.getByRole("link", { name: "Proyecto Abierto Con Vacante" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Proyecto Con Cupos Llenos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Proyecto Cerrado" })).toBeInTheDocument();
  });
});
