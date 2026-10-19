import { jest } from "@jest/globals";
import { ColaboracionService } from "../../Services/ColaboracionService.js";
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
            buscarPorId: jest.fn(),
            actualizar: jest.fn()
        };

        colaboracionRepository = {
            crear: jest.fn()
        };

        personaColaboradoraRepository = {
            buscarPorId: jest.fn(),
            actualizar: jest.fn()
        };

        service = new ColaboracionService(
            proyectoRepository,
            colaboracionRepository,
            personaColaboradoraRepository
        );
    });

    test("no permite crear una colaboración si la persona colaboradora no existe", async () => {
        personaColaboradoraRepository.buscarPorId.mockResolvedValue(null);

        const request = {
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(personaColaboradoraRepository.buscarPorId)
            .toHaveBeenCalledWith(10);
    });

    test("no permite crear una colaboración si el proyecto no existe", async () => {
        const colaborador = {
            habilidades: []
        };

        personaColaboradoraRepository.buscarPorId.mockResolvedValue(colaborador);
        proyectoRepository.buscarPorId.mockResolvedValue(null);

        const request = {
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(proyectoRepository.buscarPorId)
            .toHaveBeenCalledWith(20);
    });

    test("no permite crear una colaboración si no comparte habilidades con el proyecto", async () => {
        const colaborador = {
            habilidades: [
                { codigo: "JAVA" }
            ]
        };

        const proyecto = {
            perfiles: [
                { habilidadesRequeridas: [{ codigo: "REACT" }] }
            ]
        };

        personaColaboradoraRepository.buscarPorId.mockResolvedValue(colaborador);
        proyectoRepository.buscarPorId.mockResolvedValue(proyecto);

        const request = {
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        await expect(service.crear(request))
            .rejects.toThrow(UnprocessableEntityError);

        expect(colaboracionRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea una colaboración si comparte al menos una habilidad con el proyecto", async () => {
        const colaborador = {
            habilidades: [
                { codigo: "NODE" },
                { codigo: "REACT" }
            ],
            agregarColaboracion: jest.fn()
        };

        const proyecto = {
            perfiles: [
                { habilidadesRequeridas: [{ codigo: "PYTHON" }] },
                { habilidadesRequeridas: [{ codigo: "REACT" }] }
            ],
            agregarColaboracion: jest.fn()
        };

        const colaboracionGuardada = {
            id: 1,
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        personaColaboradoraRepository.buscarPorId.mockResolvedValue(colaborador);
        proyectoRepository.buscarPorId.mockResolvedValue(proyecto);
        colaboracionRepository.crear.mockResolvedValue(colaboracionGuardada);

        const request = {
            personaColaboradoraId: 10,
            proyectoId: 20
        };

        const resultado = await service.crear(request);

        expect(resultado).toBe(colaboracionGuardada);

        expect(colaboracionRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(colaborador.agregarColaboracion)
            .toHaveBeenCalledWith(colaboracionGuardada);

        expect(proyecto.agregarColaboracion)
            .toHaveBeenCalledWith(colaboracionGuardada);

        expect(personaColaboradoraRepository.actualizar)
            .toHaveBeenCalledWith(colaborador);

        expect(proyectoRepository.actualizar)
            .toHaveBeenCalledWith(proyecto);
    });

    test("crea una colaboración anonima", async () => {
        const colaborador = {
            habilidades: [
                { codigo: "REACT" }
            ],
            agregarColaboracion: jest.fn()
        };

        const proyecto = {
            perfiles: [
                { habilidadesRequeridas: [{ codigo: "PYTHON" }] },
                { habilidadesRequeridas: [{ codigo: "REACT" }] }
            ],
            agregarColaboracion: jest.fn()
        };

        const colaboracionGuardada = {
            id: 1,
            personaColaboradoraId: 10,
            proyectoId: 20,
            anonimidad: true
        };

        personaColaboradoraRepository.buscarPorId.mockResolvedValue(colaborador);
        proyectoRepository.buscarPorId.mockResolvedValue(proyecto);
        colaboracionRepository.crear.mockResolvedValue(colaboracionGuardada);

        const request = {
            personaColaboradoraId: 10,
            proyectoId: 20,
            anonimidad: true
        };

        const resultado = await service.crear(request);

        expect(resultado).toBe(colaboracionGuardada);
    });
});