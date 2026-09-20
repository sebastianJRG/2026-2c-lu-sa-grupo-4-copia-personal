import { jest } from "@jest/globals";
import { ColaboracionService } from "../../services/ColaboracionService.js";
import {
    NotFoundError,
    UnprocessableEntityError
} from "../../errors/AppError.js";

describe("ColaboracionService", () => {
    let proyectoRepository;
    let colaboracionRepository;
    let personaColaboradoraRepository;
    let service;

    beforeEach(() => {
        proyectoRepository = {
            buscarPorId: jest.fn()
        };

        colaboracionRepository = {
            crear: jest.fn()
        };

        personaColaboradoraRepository = {
            buscarPorId: jest.fn()
        };

        service = new ColaboracionService(
            proyectoRepository,
            colaboracionRepository,
            personaColaboradoraRepository
        );
    });

    test("no permite crear una colaboración si la persona colaboradora no existe", () => {
        personaColaboradoraRepository.buscarPorId.mockReturnValue(null);

        const request = {
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        expect(() => service.crear(request))
            .toThrow(NotFoundError);

        expect(personaColaboradoraRepository.buscarPorId)
            .toHaveBeenCalledWith(10);
    });

    test("no permite crear una colaboración si el proyecto no existe", () => {
        const colaborador = {
            habilidades: []
        };

        personaColaboradoraRepository.buscarPorId.mockReturnValue(colaborador);
        proyectoRepository.buscarPorId.mockReturnValue(null);

        const request = {
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        expect(() => service.crear(request))
            .toThrow(NotFoundError);

        expect(proyectoRepository.buscarPorId)
            .toHaveBeenCalledWith(20);
    });

    test("no permite crear una colaboración si no comparte habilidades con el proyecto", () => {
        const colaborador = {
            habilidades: [
                { codigo: "JAVA" }
            ]
        };

        const proyecto = {
            habilidadesRequeridas: [
                { codigo: "REACT" }
            ]
        };

        personaColaboradoraRepository.buscarPorId.mockReturnValue(colaborador);
        proyectoRepository.buscarPorId.mockReturnValue(proyecto);

        const request = {
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        expect(() => service.crear(request))
            .toThrow(UnprocessableEntityError);

        expect(colaboracionRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea una colaboración si comparte al menos una habilidad con el proyecto", () => {
        const colaborador = {
            habilidades: [
                { codigo: "NODE" },
                { codigo: "REACT" }
            ],
            agregarColaboracion: jest.fn()
        };

        const proyecto = {
            habilidadesRequeridas: [
                { codigo: "REACT" }
            ],
            agregarColaboracion: jest.fn()
        };

        const colaboracionGuardada = {
            id: 1,
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        personaColaboradoraRepository.buscarPorId.mockReturnValue(colaborador);
        proyectoRepository.buscarPorId.mockReturnValue(proyecto);
        colaboracionRepository.crear.mockReturnValue(colaboracionGuardada);

        const request = {
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        const resultado = service.crear(request);

        expect(resultado).toBe(colaboracionGuardada);

        expect(colaboracionRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(colaborador.agregarColaboracion)
            .toHaveBeenCalledWith(colaboracionGuardada);

        expect(proyecto.agregarColaboracion)
            .toHaveBeenCalledWith(colaboracionGuardada);
    });
});