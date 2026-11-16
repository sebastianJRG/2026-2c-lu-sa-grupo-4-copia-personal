import { apiCliente } from "./apiCliente";
import { postulacionService } from "./postulacionService";
import { perfilService } from "./perfilService";
import { notificacionService } from "./notificacionService";
import { personaColaboradoraService } from "./personaColaboradoraService";
import { colectivoService } from "./colectivoService";

jest.mock("./apiCliente", () => ({
  usarMocks: false,
  apiCliente: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
  obtenerDatos: async (peticion) => {
    const { data } = await peticion;
    return data?.data ?? data;
  },
}));

const respuesta = (data) => Promise.resolve({ data: { data } });

beforeEach(() => {
  apiCliente.get.mockImplementation(() => respuesta("get"));
  apiCliente.post.mockImplementation(() => respuesta("post"));
  apiCliente.patch.mockImplementation(() => respuesta("patch"));
});

describe("postulacionService", () => {
  test("crea una postulación sin enviar personaColaboradoraId (viene del JWT)", async () => {
    await postulacionService.crear({ perfilId: "p1", esAnonima: false });
    expect(apiCliente.post).toHaveBeenCalledWith("/postulacion", { perfilId: "p1", esAnonima: false });
    expect(apiCliente.post).not.toHaveBeenCalledWith(
      "/postulacion",
      expect.objectContaining({ personaColaboradoraId: expect.anything() })
    );
  });

  test("lista las postulaciones de una persona filtrando por query param", async () => {
    await expect(postulacionService.listarDePersona("p1")).resolves.toBe("get");
    expect(apiCliente.get).toHaveBeenCalledWith("/postulacion", { params: { personaColaboradoraId: "p1" } });
  });

  test("cambia el estado de una postulación", async () => {
    await postulacionService.cambiarEstado("post1", "ACEPTADA");
    expect(apiCliente.patch).toHaveBeenCalledWith("/postulacion/post1/estado", { estado: "ACEPTADA" });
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

describe("notificacionService.listar", () => {
  test("una persona pide sus mensajes recibidos", async () => {
    await notificacionService.listar({ personaColaboradoraId: "p1" });
    expect(apiCliente.get).toHaveBeenCalledWith("/notificaciones", { params: { personaColaboradoraId: "p1" } });
  });

  test("un colectivo pide sus mensajes enviados", async () => {
    await notificacionService.listar({ colectivoId: "c1" });
    expect(apiCliente.get).toHaveBeenCalledWith("/notificaciones", { params: { colectivoId: "c1" } });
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

describe("bajas (endpoints de E3_Desanotar)", () => {
  const resultado = { id: "post1", estado: "BAJA", fechaBaja: "2026-11-14T00:00:00Z", origenBaja: "COLECTIVO", perfilId: "perf1" };

  test("la persona se da de baja y se devuelve solo lo que cambió", async () => {
    apiCliente.patch.mockImplementation(() => respuesta(undefined).then(() => ({ data: { resultado } })));
    await expect(personaColaboradoraService.darseDeBaja("post1")).resolves.toEqual({
      estado: "BAJA", fechaBaja: "2026-11-14T00:00:00Z", origenBaja: "COLECTIVO",
    });
    expect(apiCliente.patch).toHaveBeenCalledWith("/persona-colaboradora/baja-postulacion", { postulacionId: "post1" });
  });

  test("el colectivo desasocia a una persona", async () => {
    apiCliente.patch.mockImplementation(() => Promise.resolve({ data: { resultado } }));
    await colectivoService.desasociar("p1", "post1");
    expect(apiCliente.patch).toHaveBeenCalledWith("/colectivo/baja-colaborador", { personaColaboradoraId: "p1", postulacionId: "post1" });
  });
});
