import { jest } from "@jest/globals";
import { ColectivoService } from "../../Services/ColectivoService.js";
import { BadRequestError, NotFoundError } from "../../errors/AppError.js";
import { TipoColectivo } from "../../Models/tipoColectivo.js";
import { Pais } from "../../Models/pais.js";
import { Provincia } from "../../Models/provincia.js";

describe("ColectivoService", () => {
    let colectivoRepository;
    let paisService;
    let provinciaService;
    let tipoColectivoService;
    let service;

    beforeEach(() => {
        colectivoRepository = {
            crear: jest.fn(),
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            actualizar: jest.fn(),
        };

        paisService = {
            buscarPorNombre: jest.fn(),
        };

        provinciaService = {
            buscarPorNombre: jest.fn(),
        };

        tipoColectivoService = {
            buscarPorNombre: jest.fn(),
        };

        service = new ColectivoService(
            colectivoRepository,
            paisService,
            provinciaService,
            tipoColectivoService
        );
    });

    test("crea un colectivo con su tipo y ubicación", async () => {

        const tipoColectivo = {
            nombre: "ONG"
        };

        const pais = {
            nombre: "ARGENTINA"
        };

        const provincia = {
            nombre: "BUENOS AIRES"
        };

        tipoColectivoService.buscarPorNombre.mockResolvedValue(tipoColectivo);
        paisService.buscarPorNombre.mockResolvedValue(pais);
        provinciaService.buscarPorNombre.mockResolvedValue(provincia);

        colectivoRepository.crear.mockImplementation(
            async colectivo => colectivo
        );

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        const resultado = await service.crear(request);

        expect(tipoColectivoService.buscarPorNombre)
            .toHaveBeenCalledWith("ONG");

        expect(paisService.buscarPorNombre)
            .toHaveBeenCalledWith("Argentina");

        expect(provinciaService.buscarPorNombre)
            .toHaveBeenCalledWith("Buenos Aires");

        expect(colectivoRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado.tipoColectivo)
            .toBe(tipoColectivo);

        expect(resultado.pais)
            .toBe(pais);

        expect(resultado.provincia)
            .toBe(provincia);
    });

    test("lanza NotFoundError si el tipo de colectivo no existe", async () => {
        tipoColectivoService.buscarPorNombre.mockResolvedValue(null);

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(tipoColectivoService.buscarPorNombre)
            .toHaveBeenCalledWith("ONG");

        expect(colectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("lanza NotFoundError si el pais no existe", async () => {
        tipoColectivoService.buscarPorNombre.mockResolvedValue({
            nombre: "ONG"
        });

        paisService.buscarPorNombre.mockResolvedValue(null);

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(paisService.buscarPorNombre)
            .toHaveBeenCalledWith("Argentina");

        expect(colectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("lanza NotFoundError si la provincia no existe", async () => {
        tipoColectivoService.buscarPorNombre.mockResolvedValue({
            nombre: "ONG"
        });

        paisService.buscarPorNombre.mockResolvedValue({
            nombre: "ARGENTINA"
        });

        provinciaService.buscarPorNombre.mockResolvedValue(null);

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(provinciaService.buscarPorNombre)
            .toHaveBeenCalledWith("Buenos Aires");

        expect(colectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea un colectivo sin ubicación", async () => {
        const tipoColectivo = { nombre: "ONG" };
        tipoColectivoService.buscarPorNombre.mockResolvedValue(tipoColectivo);
        colectivoRepository.crear.mockImplementation(async colectivo => colectivo);

        const resultado = await service.crear({
            nombre: "Fundación Ejemplo",
            descripcion: "",
            tipoColectivo: "ONG"
        });

        expect(paisService.buscarPorNombre).not.toHaveBeenCalled();
        expect(provinciaService.buscarPorNombre).not.toHaveBeenCalled();
        expect(resultado.tipoColectivo).toBe(tipoColectivo);
        expect(resultado.pais).toBeNull();
        expect(resultado.provincia).toBeNull();
        expect(resultado.ciudad).toBeNull();
    });

    describe("actualizar", () => {
        const ong = { nombre: "ONG" };
        const argentina = { nombre: "ARGENTINA" };
        const buenosAires = { nombre: "BUENOS AIRES" };
        let colectivo;

        beforeEach(() => {
            colectivo = {
                id: "c1",
                nombre: "Fundación Ejemplo",
                descripcion: "Descripción vieja",
                tipoColectivo: ong,
                pais: argentina,
                provincia: buenosAires,
                ciudad: "La Plata",
            };
            colectivoRepository.buscarPorId.mockResolvedValue(colectivo);
            colectivoRepository.actualizar.mockImplementation(async (c) => c);
        });

        test("actualiza nombre y descripción sin tocar la ubicación", async () => {
            const resultado = await service.actualizar("c1", { nombre: "Nuevo nombre", descripcion: "Nueva" });

            expect(resultado.nombre).toBe("Nuevo nombre");
            expect(resultado.descripcion).toBe("Nueva");
            expect(resultado.pais).toBe(argentina);
            expect(resultado.ciudad).toBe("La Plata");
            expect(paisService.buscarPorNombre).not.toHaveBeenCalled();
            expect(colectivoRepository.actualizar).toHaveBeenCalledWith(colectivo);
        });

        test("con null borra la ubicación", async () => {
            const resultado = await service.actualizar("c1", { pais: null, provincia: null, ciudad: null });

            expect(resultado.pais).toBeNull();
            expect(resultado.provincia).toBeNull();
            expect(resultado.ciudad).toBeNull();
        });

        test("cambia el tipo y la provincia buscándolos por nombre", async () => {
            const cooperativa = { nombre: "COOPERATIVA" };
            const cordoba = { nombre: "CORDOBA" };
            tipoColectivoService.buscarPorNombre.mockResolvedValue(cooperativa);
            provinciaService.buscarPorNombre.mockResolvedValue(cordoba);

            const resultado = await service.actualizar("c1", { tipoColectivo: "COOPERATIVA", provincia: "CORDOBA" });

            expect(resultado.tipoColectivo).toBe(cooperativa);
            expect(resultado.provincia).toBe(cordoba);
        });

        test("lanza NotFoundError si el colectivo no existe", async () => {
            colectivoRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.actualizar("inexistente", { nombre: "X" })).rejects.toThrow(NotFoundError);
            expect(colectivoRepository.actualizar).not.toHaveBeenCalled();
        });

        test("lanza NotFoundError si el tipo de colectivo no existe", async () => {
            tipoColectivoService.buscarPorNombre.mockResolvedValue(null);

            await expect(service.actualizar("c1", { tipoColectivo: "INVENTADO" })).rejects.toThrow(NotFoundError);
            expect(colectivoRepository.actualizar).not.toHaveBeenCalled();
        });

        test("lanza NotFoundError si el país no existe", async () => {
            paisService.buscarPorNombre.mockResolvedValue(null);

            await expect(service.actualizar("c1", { pais: "ATLANTIDA" })).rejects.toThrow(NotFoundError);
            expect(colectivoRepository.actualizar).not.toHaveBeenCalled();
        });

        test("lanza BadRequestError si queda una provincia sin país", async () => {
            await expect(service.actualizar("c1", { pais: null }))
                .rejects.toThrow(new BadRequestError("Para indicar una provincia tenés que indicar el país"));
            expect(colectivoRepository.actualizar).not.toHaveBeenCalled();
        });
    });
});
