import { jest } from "@jest/globals";
import { HitoService } from "../../Services/HitoService.js";
import { Hito } from "../../Models/hito.js";
import { NotFoundError } from "../../errors/AppError.js";

describe("HitoService", () => {
    let hitoRepository;
    let proyectoRepository;
    let service;

    beforeEach(() => {
        hitoRepository = {
            crear: jest.fn(),
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            actualizar: jest.fn(),
            eliminar: jest.fn()
        };

        proyectoRepository = {
            buscarPorId: jest.fn()
        };

        service = new HitoService(
            hitoRepository,
            proyectoRepository
        );
    });

    test("no permite crear un hito si el proyecto no existe", () => {
        proyectoRepository.buscarPorId.mockReturnValue(null);

        const request = {
            fecha: "2026-10-15",
            porcentajeConcrecion: 25,
            descripcion: "Primera versión",
            proyectoId: 10
        };

        expect(() => service.crear(request))
            .toThrow(NotFoundError);

        expect(proyectoRepository.buscarPorId)
            .toHaveBeenCalledWith(10);

        expect(hitoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea un hito cuando el proyecto existe", () => {
        const proyecto = {
            id: 10,
            titulo: "Proyecto de prueba",
            hitos: [],
            agregarHito: jest.fn()
        };

        proyectoRepository.buscarPorId.mockReturnValue(proyecto);

        hitoRepository.crear.mockImplementation((hito) => {
            hito.id = 1;
            return hito;
        });

        const request = {
            fecha: "2026-10-15",
            porcentajeConcrecion: 25,
            descripcion: "Primera versión",
            proyectoId: 10
        };

        const resultado = service.crear(request);

        expect(resultado).toBeInstanceOf(Hito);

        expect(resultado.id).toBe(1);
        expect(resultado.fecha).toBe("2026-10-15");
        expect(resultado.porcentajeConcrecion).toBe(25);
        expect(resultado.descripcion).toBe("Primera versión");
        expect(resultado.proyecto).toBe(proyecto);

        expect(hitoRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(proyecto.agregarHito)
            .toHaveBeenCalledWith(resultado);
    });

    test("obtiene todos los hitos", () => {
        const hitos = [
            { id: 1, descripcion: "Inicio" },
            { id: 2, descripcion: "Mitad del proyecto" }
        ];

        hitoRepository.obtenerTodos.mockReturnValue(hitos);

        const resultado = service.obtenerHitos();

        expect(resultado).toBe(hitos);

        expect(hitoRepository.obtenerTodos)
            .toHaveBeenCalledTimes(1);
    });

    test("obtiene un hito por id", () => {
        const hito = {
            id: 1,
            descripcion: "Primera versión"
        };

        hitoRepository.buscarPorId.mockReturnValue(hito);

        const resultado = service.obtenerPorId("1");

        expect(hitoRepository.buscarPorId)
            .toHaveBeenCalledWith(1);

        expect(resultado).toBe(hito);
    });

    test("no permite obtener un hito inexistente", () => {
        hitoRepository.buscarPorId.mockReturnValue(null);

        expect(() => service.obtenerPorId("99"))
            .toThrow(NotFoundError);

        expect(hitoRepository.buscarPorId)
            .toHaveBeenCalledWith(99);
    });

    test("actualiza todos los datos de un hito", () => {
        const hito = {
            id: 1,
            fecha: "2026-10-01",
            porcentajeConcrecion: 20,
            descripcion: "Estado inicial"
        };

        hitoRepository.buscarPorId.mockReturnValue(hito);
        hitoRepository.actualizar.mockImplementation(
            hitoActualizado => hitoActualizado
        );

        const request = {
            fecha: "2026-10-15",
            porcentajeConcrecion: 50,
            descripcion: "Proyecto a mitad de camino"
        };

        const resultado = service.actualizar(1, request);

        expect(resultado.fecha)
            .toBe("2026-10-15");

        expect(resultado.porcentajeConcrecion)
            .toBe(50);

        expect(resultado.descripcion)
            .toBe("Proyecto a mitad de camino");

        expect(hitoRepository.actualizar)
            .toHaveBeenCalledWith(hito);
    });

    test("permite actualizar parcialmente un hito", () => {
        const hito = {
            id: 1,
            fecha: "2026-10-01",
            porcentajeConcrecion: 20,
            descripcion: "Estado inicial"
        };

        hitoRepository.buscarPorId.mockReturnValue(hito);
        hitoRepository.actualizar.mockImplementation(
            hitoActualizado => hitoActualizado
        );

        const request = {
            porcentajeConcrecion: 75
        };

        const resultado = service.actualizar(1, request);

        expect(resultado.fecha)
            .toBe("2026-10-01");

        expect(resultado.porcentajeConcrecion)
            .toBe(75);

        expect(resultado.descripcion)
            .toBe("Estado inicial");
    });

    test("no permite actualizar un hito inexistente", () => {
        hitoRepository.buscarPorId.mockReturnValue(null);

        const request = {
            porcentajeConcrecion: 80
        };

        expect(() => service.actualizar(99, request))
            .toThrow(NotFoundError);

        expect(hitoRepository.actualizar)
            .not.toHaveBeenCalled();
    });

    test("elimina un hito y lo quita del proyecto", () => {
        const hito = {
            id: 1,
            descripcion: "Hito a eliminar"
        };

        const otroHito = {
            id: 2,
            descripcion: "Otro hito"
        };

        const proyecto = {
            id: 10,
            hitos: [hito, otroHito]
        };

        hito.proyecto = proyecto;

        hitoRepository.buscarPorId.mockReturnValue(hito);
        hitoRepository.eliminar.mockReturnValue(hito);

        const resultado = service.eliminar(1);

        expect(proyecto.hitos)
            .toEqual([otroHito]);

        expect(hitoRepository.eliminar)
            .toHaveBeenCalledWith(1);

        expect(resultado)
            .toBe(hito);
    });

    test("no permite eliminar un hito inexistente", () => {
        hitoRepository.buscarPorId.mockReturnValue(null);

        expect(() => service.eliminar(99))
            .toThrow(NotFoundError);

        expect(hitoRepository.eliminar)
            .not.toHaveBeenCalled();
    });

    test("permite actualizar un hito sin modificar el porcentaje de concreción", () => {
        const hito = {
            id: 1,
            fecha: "2026-10-01",
            porcentajeConcrecion: 20,
            descripcion: "Estado inicial"
        };

        hitoRepository.buscarPorId.mockReturnValue(hito);

        hitoRepository.actualizar.mockImplementation(
            hitoActualizado => hitoActualizado
        );

        const request = {
            descripcion: "Nueva descripción"
        };

        const resultado = service.actualizar(1, request);

        expect(resultado.fecha)
            .toBe("2026-10-01");

        expect(resultado.porcentajeConcrecion)
            .toBe(20);

        expect(resultado.descripcion)
            .toBe("Nueva descripción");

        expect(hitoRepository.actualizar)
            .toHaveBeenCalledWith(hito);
    });
});