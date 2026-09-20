import { jest } from "@jest/globals";
import { ColectivoService } from "../../services/ColectivoService.js";
import { NotFoundError } from "../../errors/AppError.js";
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

    test("crea un colectivo con su tipo y ubicación", () => {

        const tipoColectivo = {
            nombre: "ONG"
        };

        const pais = {
            nombre: "ARGENTINA"
        };

        const provincia = {
            nombre: "BUENOS AIRES"
        };

        tipoColectivoService.buscarPorNombre.mockReturnValue(tipoColectivo);
        paisService.buscarPorNombre.mockReturnValue(pais);
        provinciaService.buscarPorNombre.mockReturnValue(provincia);

        colectivoRepository.crear.mockImplementation(
            colectivo => colectivo
        );

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        const resultado = service.crear(request);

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

    test("lanza NotFoundError si el tipo de colectivo no existe", () => {
        tipoColectivoService.buscarPorNombre.mockReturnValue(null);

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        expect(() => service.crear(request))
            .toThrow(NotFoundError);

        expect(tipoColectivoService.buscarPorNombre)
            .toHaveBeenCalledWith("ONG");

        expect(colectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("lanza NotFoundError si el pais no existe", () => {
        tipoColectivoService.buscarPorNombre.mockReturnValue({
            nombre: "ONG"
        });

        paisService.buscarPorNombre.mockReturnValue(null);

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        expect(() => service.crear(request))
            .toThrow(NotFoundError);

        expect(paisService.buscarPorNombre)
            .toHaveBeenCalledWith("Argentina");

        expect(colectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("lanza NotFoundError si la provincia no existe", () => {
        tipoColectivoService.buscarPorNombre.mockReturnValue({
            nombre: "ONG"
        });

        paisService.buscarPorNombre.mockReturnValue({
            nombre: "ARGENTINA"
        });

        provinciaService.buscarPorNombre.mockReturnValue(null);

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        expect(() => service.crear(request))
            .toThrow(NotFoundError);

        expect(provinciaService.buscarPorNombre)
            .toHaveBeenCalledWith("Buenos Aires");

        expect(colectivoRepository.crear)
            .not.toHaveBeenCalled();
    });
});