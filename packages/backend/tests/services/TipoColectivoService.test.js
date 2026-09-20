import { jest } from "@jest/globals";
import { TipoColectivoService } from "../../Services/TipoColectivoService.js";
import { ConflictError } from "../../errors/AppError.js";
import { TipoColectivo } from "../../Models/tipoColectivo.js";

describe("TipoColectivoService", () => {
    let tipoColectivoRepository;
    let service;

    beforeEach(() => {
        tipoColectivoRepository = {
            crear: jest.fn(),
            obtenerTodos: jest.fn(),
        };

        service = new TipoColectivoService(tipoColectivoRepository);
    });

    test("crea un tipo de colectivo y normaliza el nombre a mayusculas", () => {
        tipoColectivoRepository.obtenerTodos.mockReturnValue([]);

        tipoColectivoRepository.crear.mockImplementation(
            tipoColectivo => tipoColectivo
        );

        const request = {
            nombre: "Fundacion"
        };

        const resultado = service.crear(request);

        expect(tipoColectivoRepository.obtenerTodos)
            .toHaveBeenCalledTimes(1);

        expect(tipoColectivoRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado)
            .toBeInstanceOf(TipoColectivo);

        expect(resultado.nombre)
            .toBe("FUNDACION");
    });

    test("lanza ConflictError si el tipo de colectivo ya existe", () => {
        tipoColectivoRepository.obtenerTodos.mockReturnValue([
            { nombre: "FUNDACION" }
        ]);

        const request = {
            nombre: "Fundacion"
        };

        expect(() => service.crear(request))
            .toThrow(ConflictError);

        expect(tipoColectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("busca un tipo de colectivo por nombre sin importar mayusculas y minusculas", () => {
        const fundacion = {
            nombre: "FUNDACION"
        };

        tipoColectivoRepository.obtenerTodos.mockReturnValue([
            fundacion,
            { nombre: "ONG" }
        ]);

        const resultado = service.buscarPorNombre("fundacion");

        expect(resultado)
            .toBe(fundacion);
    });

    test("devuelve null si el tipo de colectivo buscado no existe", () => {
        tipoColectivoRepository.obtenerTodos.mockReturnValue([
            { nombre: "FUNDACION" }
        ]);

        const resultado = service.buscarPorNombre("ONG");

        expect(resultado)
            .toBeNull();
    });
});