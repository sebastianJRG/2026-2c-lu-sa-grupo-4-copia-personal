import { apiCliente } from "./apiCliente";
import { postulacionService } from "./postulacionService";
import { perfilService } from "./perfilService";
import { notificacionService } from "./notificacionService";
import { personaColaboradoraService } from "./personaColaboradoraService";
import { colectivoService } from "./colectivoService";

jest.mock("./apiCliente", () => ({
  usarMocks: false,
  apiCliente: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
  obtenerDatos: async (peticion) => (await peticion).data.data,
}));

const respuesta = (data) => Promise.resolve({ data: { data } });

beforeEach(() => {
  apiCliente.get.mockImplementation(() => respuesta("get"));
  apiCliente.post.mockImplementation(() => respuesta("post"));
  apiCliente.patch.mockImplementation(() => respuesta("patch"));
});

describe("postulacionService", () => {
  test("lista las postulaciones de una persona filtrando por query param", async () => {
    await expect(postulacionService.listarDePersona("p1")).resolves.toBe("get");
    expect(apiCliente.get).toHaveBeenCalledWith("/postulacion", { params: { personaColaboradoraId: "p1" } });
  });

  test("cambia el estado de una postulación", async () => {
    await postulacionService.cambiarEstado("post1", "ACEPTADA");
    expect(apiCliente.patch).toHaveBeenCalledWith("/postulacion/post1/estado", { estado: "ACEPTADA" });
  });

  test("da de baja indicando el origen", async () => {
    await postulacionService.darDeBaja("post1", "PERSONA_COLABORADORA");
    expect(apiCliente.patch).toHaveBeenCalledWith("/postulacion/post1/estado", {
      estado: "BAJA",
      origenBaja: "PERSONA_COLABORADORA",
    });
  });
});

describe("perfilService", () => {
  test("obtiene un perfil y sus colaboradores compatibles", async () => {
    await perfilService.obtener("perf1");
    await perfilService.colaboradoresCompatibles("perf1");
    expect(apiCliente.get).toHaveBeenCalledWith("/perfil/perf1");
    expect(apiCliente.get).toHaveBeenCalledWith("/perfil/perf1/colaboradores-compatibles");
  });
});

describe("notificacionService", () => {
  test("envía solo los campos que acepta el back", async () => {
    await notificacionService.enviar({ personaColaboradoraId: "p1", colectivoId: "c1", perfilId: "perf1", contenido: "Hola", extra: 1 });
    expect(apiCliente.post).toHaveBeenCalledWith("/notificaciones", {
      personaColaboradoraId: "p1",
      colectivoId: "c1",
      perfilId: "perf1",
      contenido: "Hola",
    });
  });
});

describe("personaColaboradoraService", () => {
  test("obtiene datos públicos, contacto y proyectos compatibles", async () => {
    await personaColaboradoraService.obtener("p1");
    await personaColaboradoraService.obtenerContacto("p1", "c1");
    await personaColaboradoraService.proyectosCompatibles("p1");
    expect(apiCliente.get).toHaveBeenCalledWith("/persona-colaboradora/p1");
    expect(apiCliente.get).toHaveBeenCalledWith("/persona-colaboradora/p1/contacto", { params: { colectivoId: "c1" } });
    expect(apiCliente.get).toHaveBeenCalledWith("/persona-colaboradora/p1/proyectos-compatibles");
  });

  test("codifica los ids en la URL", async () => {
    await personaColaboradoraService.obtener("a/b");
    expect(apiCliente.get).toHaveBeenCalledWith("/persona-colaboradora/a%2Fb");
  });
});

describe("colectivoService", () => {
  test("obtiene las postulaciones recibidas", async () => {
    await colectivoService.postulaciones("c1");
    expect(apiCliente.get).toHaveBeenCalledWith("/colectivo/c1/postulaciones");
  });
});
