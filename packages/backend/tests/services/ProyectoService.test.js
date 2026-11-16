import { jest } from "@jest/globals";
import { BadRequestError, ForbiddenError, NotFoundError } from "../../errors/AppError.js";
import { ProyectoService } from "../../Services/ProyectoService.js";

describe("ProyectoService", () => {
    let proyectoRepository;
    let colectivoRepository;
    let perfilRepository;
    let service;

    beforeEach(() => {
        proyectoRepository = {
            crear: jest.fn(),
            buscarPorId: jest.fn(),
            obtenerTodos: jest.fn(),
            actualizar: jest.fn()
        };

        colectivoRepository = {
            buscarPorId: jest.fn(),
            actualizar: jest.fn()
        };

        perfilRepository = {
            buscarPorId: jest.fn(),
            actualizar: jest.fn()
        };

        service = new ProyectoService(
            proyectoRepository,
            colectivoRepository,
            perfilRepository
        );
    });

    test("no permite crear un proyecto si el colectivo no existe", async () => {
        colectivoRepository.buscarPorId.mockResolvedValue(null);

        const request = {
            perfiles: []
        };

        await expect(service.crear(request, 10))
            .rejects.toThrow(NotFoundError);

        expect(proyectoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("no permite crear un proyecto si un perfil no existe", async () => {
        const colectivo = {
            proyectos: []
        };

        colectivoRepository.buscarPorId.mockResolvedValue(colectivo);
        perfilRepository.buscarPorId.mockResolvedValue(null);

        const request = {
            perfiles: [5]
        };

        await expect(service.crear(request, 10))
            .rejects.toThrow(NotFoundError);

        expect(perfilRepository.buscarPorId)
            .toHaveBeenCalledWith(5);

        expect(proyectoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea un proyecto cuando el colectivo y los perfiles existen", async () => {
        const colectivo = {
            proyectos: []
        };

        const perfil = {
            nombre: "Frontend",
            colectivo: 10,
            agregarProyecto: jest.fn()
        };

        colectivoRepository.buscarPorId.mockResolvedValue(colectivo);
        perfilRepository.buscarPorId.mockResolvedValue(perfil);

        proyectoRepository.crear.mockImplementation(
            async proyecto => proyecto
        );

        const request = {
            titulo: "Página web",
            descripcion: "Desarrollo de una página web",
            fechaAlta: new Date(),
            fechaCierre: null,
            perfiles: [5]
        };

        const resultado = await service.crear(request, 10);

        expect(proyectoRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado.titulo)
            .toBe("Página web");

        expect(resultado.perfiles)
            .toContain(perfil);

        expect(colectivo.proyectos)
            .toContain(resultado);

        expect(colectivoRepository.actualizar)
            .toHaveBeenCalledWith(colectivo);
    });

    test("cierra un proyecto existente", async () => {
        const proyecto = {
            colectivo: { id: "colectivo-a" },
            cerrar: jest.fn()
        };

        proyectoRepository.buscarPorId.mockResolvedValue(proyecto);
        proyectoRepository.actualizar.mockImplementation(
            async proyecto => proyecto
        );

        const resultado = await service.cerrar(10, "colectivo-a");

        expect(proyecto.cerrar)
            .toHaveBeenCalledTimes(1);

        expect(resultado)
            .toBe(proyecto);
    });

    test("no permite cerrar un proyecto inexistente", async () => {
        proyectoRepository.buscarPorId.mockResolvedValue(null);

        await expect(service.cerrar(99, "colectivo-a"))
            .rejects.toThrow(NotFoundError);
    });

    test("crea el proyecto con el colectivo del token aunque el body traiga otro colectivoId", async () => {
        const colectivo = { proyectos: [] };
        colectivoRepository.buscarPorId.mockResolvedValue(colectivo);
        perfilRepository.buscarPorId.mockResolvedValue({ colectivo: "colectivo-a", agregarProyecto: jest.fn() });
        proyectoRepository.crear.mockImplementation(async proyecto => proyecto);

        await service.crear({ titulo: "X", colectivoId: "colectivo-b", perfiles: [5] }, "colectivo-a");

        expect(colectivoRepository.buscarPorId).toHaveBeenCalledWith("colectivo-a");
        expect(colectivoRepository.buscarPorId).not.toHaveBeenCalledWith("colectivo-b");
    });

    test("no permite crear un proyecto con un perfil que ya pertenece a otro proyecto", async () => {
        colectivoRepository.buscarPorId.mockResolvedValue({ proyectos: [] });
        perfilRepository.buscarPorId.mockResolvedValue({ proyectoId: "proyecto-ajeno" });

        await expect(service.crear({ titulo: "X", perfiles: [5] }, "colectivo-a"))
            .rejects.toThrow(BadRequestError);

        expect(proyectoRepository.crear).not.toHaveBeenCalled();
    });

    describe("operaciones sobre un proyecto de otro colectivo", () => {
        let proyectoAjeno;

        beforeEach(() => {
            proyectoAjeno = {
                id: "proyecto-1",
                estado: "PUBLICADO",
                colectivo: { id: "colectivo-a" },
                perfiles: [{ id: "perfil-1" }],
                estaCerrado: () => false,
                cerrar: jest.fn(),
            };
            proyectoRepository.buscarPorId.mockResolvedValue(proyectoAjeno);
        });

        test("no permite editarlo", async () => {
            await expect(service.actualizar("proyecto-1", { titulo: "Otro" }, "colectivo-b"))
                .rejects.toThrow(ForbiddenError);
            expect(proyectoRepository.actualizar).not.toHaveBeenCalled();
        });

        test("no permite cerrarlo", async () => {
            await expect(service.cerrar("proyecto-1", "colectivo-b"))
                .rejects.toThrow(ForbiddenError);
            expect(proyectoAjeno.cerrar).not.toHaveBeenCalled();
        });

        test("no permite agregarle perfiles", async () => {
            await expect(service.agregarPerfil("proyecto-1", "perfil-2", "colectivo-b"))
                .rejects.toThrow(ForbiddenError);
            expect(perfilRepository.actualizar).not.toHaveBeenCalled();
        });

        test("no permite cambiar el límite de sus perfiles", async () => {
            await expect(service.actualizarLimitePerfil("proyecto-1", "perfil-1", 3, "colectivo-b"))
                .rejects.toThrow(ForbiddenError);
            expect(perfilRepository.actualizar).not.toHaveBeenCalled();
        });

        test("el colectivo dueño sí puede editarlo", async () => {
            proyectoRepository.actualizar.mockImplementation(async proyecto => proyecto);

            const resultado = await service.actualizar("proyecto-1", { titulo: "Nuevo" }, "colectivo-a");

            expect(resultado.titulo).toBe("Nuevo");
        });

        test("el colectivo dueño sí puede cambiar el límite de un perfil", async () => {
            const perfil = { id: "perfil-1" };
            perfilRepository.buscarPorId.mockResolvedValue(perfil);

            await service.actualizarLimitePerfil("proyecto-1", "perfil-1", 3, "colectivo-a");

            expect(perfil.limiteColaboraciones).toBe(3);
        });
    });

    test("no permite crear un proyecto con un perfil suelto de otro colectivo", async () => {
        colectivoRepository.buscarPorId.mockResolvedValue({ proyectos: [] });
        perfilRepository.buscarPorId.mockResolvedValue({ colectivo: "colectivo-b", proyectoId: null });

        await expect(service.crear({ titulo: "X", perfiles: [5] }, "colectivo-a"))
            .rejects.toThrow(ForbiddenError);

        expect(proyectoRepository.crear).not.toHaveBeenCalled();
    });

    test("no permite agregar a un proyecto propio un perfil suelto de otro colectivo", async () => {
        proyectoRepository.buscarPorId.mockResolvedValue({
            estado: "PUBLICADO",
            colectivo: { id: "colectivo-a" },
            perfiles: [],
        });
        perfilRepository.buscarPorId.mockResolvedValue({ id: "perfil-2", colectivo: "colectivo-b", proyectoId: null });

        await expect(service.agregarPerfil("proyecto-1", "perfil-2", "colectivo-a"))
            .rejects.toThrow(ForbiddenError);

        expect(proyectoRepository.actualizar).not.toHaveBeenCalled();
    });
});
