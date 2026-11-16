import { jest } from "@jest/globals";
import { Hito } from "../../Models/hito.js";
import { HitoService } from "../../Services/HitoService.js";
import { ForbiddenError, NotFoundError } from "../../errors/AppError.js";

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
            buscarPorId: jest.fn(),
            actualizar: jest.fn()
        };

        service = new HitoService(
            hitoRepository,
            proyectoRepository
        );
    });

    test("no permite crear un hito si el proyecto no existe", async () => {
        proyectoRepository.buscarPorId.mockResolvedValue(null);

        const request = {
            fecha: "2026-10-15",
            porcentajeConcrecion: 25,
            descripcion: "Primera versión",
            proyectoId: 10
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(proyectoRepository.buscarPorId)
            .toHaveBeenCalledWith(10);

        expect(hitoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea un hito cuando el proyecto existe", async () => {
        const proyecto = {
            id: 10,
            titulo: "Proyecto de prueba",
            colectivo: { id: "colectivo-a" },
            hitos: [],
            agregarHito: jest.fn()
        };

        proyectoRepository.buscarPorId.mockResolvedValue(proyecto);
        proyectoRepository.actualizar.mockResolvedValue(proyecto);

        hitoRepository.crear.mockImplementation(async (hito) => {
            hito.id = 1;
            return hito;
        });

        const request = {
            fecha: "2026-10-15",
            porcentajeConcrecion: 25,
            descripcion: "Primera versión",
            proyectoId: 10
        };

        const resultado = await service.crear(request, "colectivo-a");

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

        expect(proyectoRepository.actualizar)
            .toHaveBeenCalledWith(proyecto);
    });

    test("obtiene todos los hitos", async () => {
        const hitos = [
            { id: 1, descripcion: "Inicio" },
            { id: 2, descripcion: "Mitad del proyecto" }
        ];

        hitoRepository.obtenerTodos.mockResolvedValue(hitos);

        const resultado = await service.obtenerHitos();

        expect(resultado).toBe(hitos);
        expect(hitoRepository.obtenerTodos)
            .toHaveBeenCalledTimes(1);
    });

    test("obtiene un hito por id", async () => {
        const hito = {
            id: 1,
            descripcion: "Primera versión"
        };

        hitoRepository.buscarPorId.mockResolvedValue(hito);

        const resultado = await service.obtenerPorId("1");

        expect(hitoRepository.buscarPorId)
            .toHaveBeenCalledWith("1");

        expect(resultado).toBe(hito);
    });

    test("no permite obtener un hito inexistente", async () => {
        hitoRepository.buscarPorId.mockResolvedValue(null);

        await expect(service.obtenerPorId("99"))
            .rejects.toThrow(NotFoundError);

        expect(hitoRepository.buscarPorId)
            .toHaveBeenCalledWith("99");
    });

    test("actualiza todos los datos de un hito", async () => {
        const hito = {
            id: 1,
            fecha: "2026-10-01",
            porcentajeConcrecion: 20,
            descripcion: "Estado inicial",
            proyecto: { id: 10 }
        };

        hitoRepository.buscarPorId.mockResolvedValue(hito);
        proyectoRepository.buscarPorId.mockResolvedValue({ id: 10, colectivo: { id: "colectivo-a" } });
        hitoRepository.actualizar.mockImplementation(
            async (hitoActualizado) => hitoActualizado
        );

        const request = {
            fecha: "2026-10-15",
            porcentajeConcrecion: 50,
            descripcion: "Proyecto a mitad de camino"
        };

        const resultado = await service.actualizar(1, request, "colectivo-a");

        expect(resultado.fecha).toBe("2026-10-15");
        expect(resultado.porcentajeConcrecion).toBe(50);
        expect(resultado.descripcion).toBe("Proyecto a mitad de camino");

        expect(hitoRepository.actualizar)
            .toHaveBeenCalledWith(hito);
    });

    test("permite actualizar parcialmente un hito", async () => {
        const hito = {
            id: 1,
            fecha: "2026-10-01",
            porcentajeConcrecion: 20,
            descripcion: "Estado inicial",
            proyecto: { id: 10 }
        };

        hitoRepository.buscarPorId.mockResolvedValue(hito);
        proyectoRepository.buscarPorId.mockResolvedValue({ id: 10, colectivo: { id: "colectivo-a" } });
        hitoRepository.actualizar.mockImplementation(
            async (hitoActualizado) => hitoActualizado
        );

        const request = {
            porcentajeConcrecion: 75
        };

        const resultado = await service.actualizar(1, request, "colectivo-a");

        expect(resultado.fecha).toBe("2026-10-01");
        expect(resultado.porcentajeConcrecion).toBe(75);
        expect(resultado.descripcion).toBe("Estado inicial");
    });

    test("no permite actualizar un hito inexistente", async () => {
        hitoRepository.buscarPorId.mockResolvedValue(null);

        const request = {
            porcentajeConcrecion: 80
        };

        await expect(service.actualizar(99, request))
            .rejects.toThrow(NotFoundError);

        expect(hitoRepository.actualizar)
            .not.toHaveBeenCalled();
    });

    test("elimina un hito y lo quita del proyecto", async () => {
        const hito = {
            id: 1,
            descripcion: "Hito a eliminar",
            proyecto: { id: 10 }
        };

        const otroHito = {
            id: 2,
            descripcion: "Otro hito"
        };

        const proyecto = {
            id: 10,
            colectivo: { id: "colectivo-a" },
            hitos: [hito, otroHito]
        };

        hitoRepository.buscarPorId.mockResolvedValue(hito);
        proyectoRepository.buscarPorId.mockResolvedValue(proyecto);
        proyectoRepository.actualizar.mockResolvedValue(proyecto);
        hitoRepository.eliminar.mockResolvedValue(hito);

        const resultado = await service.eliminar(1, "colectivo-a");

        expect(proyecto.hitos).toEqual([otroHito]);
        expect(hitoRepository.eliminar).toHaveBeenCalledWith(1);
        expect(proyectoRepository.actualizar).toHaveBeenCalledWith(proyecto);
        expect(resultado).toBe(hito);
    });

    test("no permite eliminar un hito inexistente", async () => {
        hitoRepository.buscarPorId.mockResolvedValue(null);

        await expect(service.eliminar(99))
            .rejects.toThrow(NotFoundError);

        expect(hitoRepository.eliminar)
            .not.toHaveBeenCalled();
    });

    test("permite actualizar un hito sin modificar el porcentaje de concreción", async () => {
        const hito = {
            id: 1,
            fecha: "2026-10-01",
            porcentajeConcrecion: 20,
            descripcion: "Estado inicial",
            proyecto: { id: 10 }
        };

        hitoRepository.buscarPorId.mockResolvedValue(hito);
        proyectoRepository.buscarPorId.mockResolvedValue({ id: 10, colectivo: { id: "colectivo-a" } });
        hitoRepository.actualizar.mockImplementation(
            async (hitoActualizado) => hitoActualizado
        );

        const request = {
            descripcion: "Nueva descripción"
        };

        const resultado = await service.actualizar(1, request, "colectivo-a");

        expect(resultado.fecha).toBe("2026-10-01");
        expect(resultado.porcentajeConcrecion).toBe(20);
        expect(resultado.descripcion).toBe("Nueva descripción");

        expect(hitoRepository.actualizar)
            .toHaveBeenCalledWith(hito);
    });

    describe("hitos de un proyecto de otro colectivo", () => {
        const proyectoAjeno = { id: 10, colectivo: { id: "colectivo-a" }, hitos: [], agregarHito: jest.fn() };
        const hitoAjeno = { id: 1, descripcion: "Hito ajeno", proyecto: { id: 10 } };

        beforeEach(() => {
            proyectoRepository.buscarPorId.mockResolvedValue(proyectoAjeno);
            hitoRepository.buscarPorId.mockResolvedValue({ ...hitoAjeno });
        });

        test("no permite crearle un hito", async () => {
            await expect(service.crear({ fecha: "2026-10-15", porcentajeConcrecion: 10, descripcion: "X", proyectoId: 10 }, "colectivo-b"))
                .rejects.toThrow(ForbiddenError);
            expect(hitoRepository.crear).not.toHaveBeenCalled();
        });

        test("no permite editar uno de sus hitos", async () => {
            await expect(service.actualizar(1, { descripcion: "Otro" }, "colectivo-b"))
                .rejects.toThrow(ForbiddenError);
            expect(hitoRepository.actualizar).not.toHaveBeenCalled();
        });

        test("no permite eliminar uno de sus hitos", async () => {
            await expect(service.eliminar(1, "colectivo-b"))
                .rejects.toThrow(ForbiddenError);
            expect(hitoRepository.eliminar).not.toHaveBeenCalled();
            expect(proyectoRepository.actualizar).not.toHaveBeenCalled();
        });
    });
});
