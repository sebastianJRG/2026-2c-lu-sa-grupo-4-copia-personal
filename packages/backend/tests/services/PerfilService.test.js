import { jest } from "@jest/globals";
import { PerfilService } from "../../Services/PerfilService.js";
import { ForbiddenError, NotFoundError } from "../../errors/AppError.js";
import { PersonaColaboradora } from "../../Models/personaColaboradora.js";
import { Perfil } from "../../Models/perfil.js";

describe("PerfilService", () => {
    let perfilRepository;
    let habilidadRepository;
    let proyectoRepository;
    let personaColaboradoraRepository;
    let service;

    beforeEach(() => {
        perfilRepository = { buscarPorId: jest.fn(), 
            crear: jest.fn(), 
            obtenerTodos: jest.fn(), 
            actualizar: jest.fn(),
            eliminar: jest.fn()};
        habilidadRepository = { buscarPorId: jest.fn() };
        proyectoRepository = { buscarPorId: jest.fn(), actualizar: jest.fn(),
            modelo: {
                updateMany: jest.fn()
            }
         };
        personaColaboradoraRepository = { obtenerTodos: jest.fn() };

        service = new PerfilService(
            perfilRepository, 
            habilidadRepository, 
            proyectoRepository,
            personaColaboradoraRepository,
        );
    });

    describe("obtenerColaboradoresCompatibles", () => {
        const react = { id: "h1", codigo: "REACT" };
        const node = { id: "h2", codigo: "NODE" };

        test("falla si el perfil no existe", async () => {
            perfilRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerColaboradoresCompatibles("noexiste"))
                .rejects.toThrow(NotFoundError);
            expect(personaColaboradoraRepository.obtenerTodos).not.toHaveBeenCalled();
        });

        test("devuelve solo las personas con todas las habilidades requeridas", async () => {
            const perfil = { id: "p1", habilidadesRequeridas: [react, node], habilidadesOpcionales: [] };
            const completa = new PersonaColaboradora("a", "Ana", "Gomez", "OTHERS", "", [], [react, node]);
            const incompleta = new PersonaColaboradora("b", "Beto", "Diaz", "OTHERS", "", [], [react]);

            perfilRepository.buscarPorId.mockResolvedValue(perfil);
            personaColaboradoraRepository.obtenerTodos.mockResolvedValue([completa, incompleta]);

            const resultado = await service.obtenerColaboradoresCompatibles("p1");

            expect(perfilRepository.buscarPorId).toHaveBeenCalledWith("p1");
            expect(resultado).toEqual([completa]);
        });
    });

    describe("crear perfiles", () => {

        test("crear perfil sin habilidad requerida valida", async () => {
            const react = { id: "h1", codigo: "REACT" };
            const perfil = { id: "p1", habilidadesRequeridas: [react], habilidadesOpcionales: [] };

            habilidadRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.crear(perfil)).rejects.toThrow(NotFoundError);
        });

        test("crear perfil sin habilidad opcional valida", async () => {
            const react = { id: "h1", codigo: "REACT" };
            const perfil = { id: "p1", habilidadesRequeridas: ["h1"], habilidadesOpcionales: ["h2"] };

            habilidadRepository.buscarPorId.mockResolvedValueOnce(react).mockResolvedValueOnce(null);

            await expect(service.crear(perfil)).rejects.toThrow(NotFoundError);
        });

        test("crear perfil", async () => {
            const react = { id: "h1", codigo: "REACT" };
            const node = { id: "h2", codigo: "NODE" };
            const perfil = { id: "p1", habilidadesRequeridas: ["h1"], habilidadesOpcionales: ["h2"] };

            habilidadRepository.buscarPorId.mockResolvedValueOnce(react).mockResolvedValueOnce(node);
            perfilRepository.crear.mockResolvedValue(perfil);

            const resultado = await service.crear(perfil, "colectivo-a");

            expect(resultado).toEqual(perfil);
            expect(perfilRepository.crear).toHaveBeenCalledWith(expect.objectContaining({ colectivo: "colectivo-a" }));
            expect(habilidadRepository.buscarPorId).toHaveBeenCalledWith("h1");
            expect(habilidadRepository.buscarPorId).toHaveBeenCalledWith("h2");
        });

    });

    describe("obtener perfiles", () => {
        test("obtener perfiles", async () => {
            const perfil1 = { id: "p1", habilidadesRequeridas: ["h1"], habilidadesOpcionales: [] };
            const perfil2 = { id: "p2", habilidadesRequeridas: ["h1"], habilidadesOpcionales: [] };

            perfilRepository.obtenerTodos.mockResolvedValue([perfil1, perfil2]);

            await expect(service.obtenerPerfiles()).resolves.toEqual([perfil1, perfil2]);
        });

        test("obtener perfil por id", async () => {
            const perfil = { id: "p1", habilidadesRequeridas: ["h1"], habilidadesOpcionales: [] };

            perfilRepository.buscarPorId.mockResolvedValue(perfil);

            await expect(service.obtenerPorId("p1")).resolves.toEqual(perfil);
        });

        test("obtener perfil por id que no existe", async () => {
            perfilRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerPorId("p1")).rejects.toThrow(NotFoundError);
        });
    });

    describe("actualizar perfiles", () => {
        test("actualizar perfil pasando todos los campos opcionales", async () => {
        const perfilExistente = {
            id: "p1",
            nombre: "Nombre Viejo",
            descripcion: "Desc Vieja",
            unidadCompromiso: "HORAS_SEMANALES",
            cantidadHoras: 10,
            modalidadesColaboracion: [],
            habilidadesRequeridas: [],
            habilidadesOpcionales: [],
            colectivo: "colectivo-a"
        };

        const updateRequest = {
            nombre: "Desarrollador Full Stack",
            descripcion: "Nueva descripción del perfil",
            unidadCompromiso: "HORAS_TOTALES",
            cantidadHoras: 20,
            modalidadesColaboracion: ["GRATUITA"],
            habilidadesRequeridas: ["h1"],
            habilidadesOpcionales: ["h2"] 
        };

        const h1 = { id: "h1", codigo: "REACT" };
        const h2 = { id: "h2", codigo: "NODE" };
        habilidadRepository.buscarPorId.mockImplementation(async id => ({ h1, h2 })[id] ?? null);
        perfilRepository.buscarPorId.mockResolvedValue({ ...perfilExistente });
        perfilRepository.actualizar.mockImplementation(p => Promise.resolve(p));

        const resultado = await service.actualizar("p1", updateRequest, "colectivo-a");

        expect(resultado.nombre).toBe("Desarrollador Full Stack");
        expect(resultado.habilidadesRequeridas).toEqual([h1]);
        expect(resultado.habilidadesOpcionales).toEqual([h2]);
        expect(perfilRepository.actualizar).toHaveBeenCalled();
    });

    test("actualizar perfil parcialmente sin enviar campos (evalúa ramas 'false' de los ifs)", async () => {
        const perfilExistente = {
            id: "p1",
            nombre: "Nombre Original",
            descripcion: "Desc Original",
            unidadCompromiso: "HORAS_TOTALES",
            cantidadHoras: 15,
            modalidadesColaboracion: ["GRATUITA"],
            habilidadesRequeridas: ["h1"],
            habilidadesOpcionales: ["h2"],
            colectivo: "colectivo-a"
        };

        const updateRequestVacio = {};

        perfilRepository.buscarPorId.mockResolvedValue({ ...perfilExistente });
        perfilRepository.actualizar.mockImplementation(p => Promise.resolve(p));

        const resultado = await service.actualizar("p1", updateRequestVacio, "colectivo-a");

        expect(resultado.nombre).toBe("Nombre Original");
        expect(resultado.habilidadesOpcionales).toEqual(["h2"]);
        expect(perfilRepository.actualizar).toHaveBeenCalledWith(perfilExistente);
    });

    test("actualizar perfil con una habilidad que no existe falla sin guardar", async () => {
        perfilRepository.buscarPorId.mockResolvedValue({ id: "p1", colectivo: "colectivo-a" });
        habilidadRepository.buscarPorId.mockResolvedValue(null);

        await expect(service.actualizar("p1", { habilidadesRequeridas: ["000000000000000000000000"] }, "colectivo-a"))
            .rejects.toThrow(NotFoundError);
        expect(perfilRepository.actualizar).not.toHaveBeenCalled();
    });

    test("actualizar perfil inexistente", async () => {
        perfilRepository.buscarPorId.mockResolvedValue(null);

        await expect(service.actualizar("p1", {})).rejects.toThrow(NotFoundError);
    });
    });

    describe("eliminar perfiles", () => {
        test("eliminar perfil", async () => {
            const perfil = { id: "p1", habilidadesRequeridas: ["h1"], habilidadesOpcionales: [], colectivo: "colectivo-a" };

            perfilRepository.buscarPorId.mockResolvedValue(perfil);
            perfilRepository.eliminar.mockResolvedValue(perfil);
            proyectoRepository.modelo.updateMany.mockResolvedValue({ acknowledged: true, modifiedCount: 1 });

            await expect(service.eliminar("p1", "colectivo-a")).resolves.toEqual(perfil);

            expect(perfilRepository.buscarPorId).toHaveBeenCalledWith("p1");
            expect(proyectoRepository.modelo.updateMany).toHaveBeenCalledWith(
                { perfiles: "p1" },
                { $pull: { perfiles: "p1" } }
            );
            expect(perfilRepository.eliminar).toHaveBeenCalledWith("p1");
        });

        test("eliminar perfil que no existe", async () => {
            perfilRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.eliminar("p1")).rejects.toThrow(NotFoundError);
        });
    });

    describe("perfiles de otro colectivo", () => {
        test("no permite editar un perfil suelto de otro colectivo", async () => {
            perfilRepository.buscarPorId.mockResolvedValue({ id: "p1", colectivo: "colectivo-a", proyectoId: null });

            await expect(service.actualizar("p1", { nombre: "Otro" }, "colectivo-b")).rejects.toThrow(ForbiddenError);
            expect(perfilRepository.actualizar).not.toHaveBeenCalled();
        });

        test("no permite eliminar un perfil de otro colectivo", async () => {
            perfilRepository.buscarPorId.mockResolvedValue({ id: "p1", colectivo: "colectivo-a", proyectoId: null });

            await expect(service.eliminar("p1", "colectivo-b")).rejects.toThrow(ForbiddenError);
            expect(proyectoRepository.modelo.updateMany).not.toHaveBeenCalled();
            expect(perfilRepository.eliminar).not.toHaveBeenCalled();
        });

        test("en un perfil viejo sin colectivo toma el dueño de su proyecto", async () => {
            perfilRepository.buscarPorId.mockResolvedValue({ id: "p1", proyectoId: "proyecto-1" });
            proyectoRepository.buscarPorId.mockResolvedValue({ id: "proyecto-1", colectivo: { id: "colectivo-a" } });
            perfilRepository.actualizar.mockImplementation(p => Promise.resolve(p));

            await expect(service.actualizar("p1", { nombre: "Otro" }, "colectivo-b")).rejects.toThrow(ForbiddenError);

            const resultado = await service.actualizar("p1", { nombre: "Nuevo" }, "colectivo-a");
            expect(resultado.nombre).toBe("Nuevo");
            expect(proyectoRepository.buscarPorId).toHaveBeenCalledWith("proyecto-1");
        });

        test("no permite editar un perfil viejo sin colectivo ni proyecto", async () => {
            perfilRepository.buscarPorId.mockResolvedValue({ id: "p1", proyectoId: null });

            await expect(service.actualizar("p1", { nombre: "Otro" }, "colectivo-a")).rejects.toThrow(ForbiddenError);
        });
    });
});
