import { jest } from "@jest/globals";
import { NotFoundError } from "../../errors/AppError.js";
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
            colectivoId: 10,
            perfiles: []
        };

        await expect(service.crear(request))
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
            colectivoId: 10,
            perfiles: [5]
        };

        await expect(service.crear(request))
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
            colectivoId: 10,
            perfiles: [5]
        };

        const resultado = await service.crear(request);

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
            cerrar: jest.fn()
        };

        proyectoRepository.buscarPorId.mockResolvedValue(proyecto);
        proyectoRepository.actualizar.mockImplementation(
            async proyecto => proyecto
        );

        const resultado = await service.cerrar(10);

        expect(proyecto.cerrar)
            .toHaveBeenCalledTimes(1);

        expect(resultado)
            .toBe(proyecto);
    });

    test("no permite cerrar un proyecto inexistente", async () => {
        proyectoRepository.buscarPorId.mockResolvedValue(null);

        await expect(service.cerrar(99))
            .rejects.toThrow(NotFoundError);
    });
});
