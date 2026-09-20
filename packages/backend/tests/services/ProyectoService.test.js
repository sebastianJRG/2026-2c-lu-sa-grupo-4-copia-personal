import { jest } from "@jest/globals";
import { ProyectoService } from "../../services/ProyectoService.js";
import { NotFoundError } from "../../errors/AppError.js";
import { EstadoProyecto } from "../../models/estadoProyecto.js";

describe("ProyectoService", () => {
    let proyectoRepository;
    let colectivoRepository;
    let habilidadRepository;
    let service;

    beforeEach(() => {
        proyectoRepository = {
            crear: jest.fn(),
            buscarPorId: jest.fn(),
            obtenerTodos: jest.fn()
        };

        colectivoRepository = {
            buscarPorId: jest.fn()
        };

        habilidadRepository = {
            buscarPorId: jest.fn()
        };

        service = new ProyectoService(
            proyectoRepository,
            colectivoRepository,
            habilidadRepository
        );
    });

    test("no permite crear un proyecto si el colectivo no existe", () => {
        colectivoRepository.buscarPorId.mockReturnValue(null);

        const request = {
            colectivoId: 10,
            habilidadesRequeridasIds: []
        };

        expect(() => service.crear(request))
            .toThrow(NotFoundError);

        expect(proyectoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("no permite crear un proyecto si una habilidad requerida no existe", () => {
        const colectivo = {
            proyectos: []
        };

        colectivoRepository.buscarPorId.mockReturnValue(colectivo);
        habilidadRepository.buscarPorId.mockReturnValue(null);

        const request = {
            colectivoId: 10,
            habilidadesRequeridasIds: [5]
        };

        expect(() => service.crear(request))
            .toThrow(NotFoundError);

        expect(habilidadRepository.buscarPorId)
            .toHaveBeenCalledWith(5);

        expect(proyectoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea un proyecto cuando el colectivo y las habilidades existen", () => {
        const colectivo = {
            proyectos: []
        };

        const habilidad = {
            codigo: "REACT",
            titulo: "React"
        };

        colectivoRepository.buscarPorId.mockReturnValue(colectivo);
        habilidadRepository.buscarPorId.mockReturnValue(habilidad);

        proyectoRepository.crear.mockImplementation(
            proyecto => proyecto
        );

        const request = {
            titulo: "Página web",
            descripcion: "Desarrollo de una página web",
            unidadCompromiso: "SEMANAL",
            cantidadHoras: 5,
            modalidadesColaboracion: [],
            fechaAlta: new Date(),
            fechaCierre: null,
            colectivoId: 10,
            habilidadesRequeridasIds: [5]
        };

        const resultado = service.crear(request);

        expect(proyectoRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado.titulo).toBe("Página web");

        expect(resultado.habilidadesRequeridas)
            .toContain(habilidad);

        expect(colectivo.proyectos)
            .toContain(resultado);
    });

    test("cierra un proyecto existente", () => {
        const proyecto = {
            cerrar: jest.fn()
        };

        proyectoRepository.buscarPorId.mockReturnValue(proyecto);

        const resultado = service.cerrar(10);

        expect(proyecto.cerrar)
            .toHaveBeenCalledTimes(1);

        expect(resultado).toBe(proyecto);
    });

    test("no permite cerrar un proyecto inexistente", () => {
        proyectoRepository.buscarPorId.mockReturnValue(null);

        expect(() => service.cerrar(99))
            .toThrow(NotFoundError);
    });
});