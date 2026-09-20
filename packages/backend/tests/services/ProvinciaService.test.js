import { jest } from "@jest/globals";
import { ProvinciaService } from "../../Services/ProvinciaService.js";
import { ConflictError } from "../../errors/AppError.js";
import { Provincia } from "../../Models/provincia.js";

describe("ProvinciaService", () => {
    let provinciaRepository;
    let service;

    beforeEach(() => {
        provinciaRepository = {
            crear: jest.fn(),
            obtenerTodos: jest.fn(),
        };

        service = new ProvinciaService(provinciaRepository);
    });

    test("crea una provincia y normaliza el nombre a mayusculas", () => {
        provinciaRepository.obtenerTodos.mockReturnValue([]);

        provinciaRepository.crear.mockImplementation(
            provincia => provincia
        );

        const request = {
            nombre: "Buenos Aires"
        };

        const resultado = service.crear(request);

        expect(provinciaRepository.obtenerTodos)
            .toHaveBeenCalledTimes(1);

        expect(provinciaRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado)
            .toBeInstanceOf(Provincia);

        expect(resultado.nombre)
            .toBe("BUENOS AIRES");
    });

    test("lanza ConflictError si la provincia ya existe", () => {
        provinciaRepository.obtenerTodos.mockReturnValue([
            { nombre: "BUENOS AIRES" }
        ]);

        const request = {
            nombre: "Buenos Aires"
        };

        expect(() => service.crear(request))
            .toThrow(ConflictError);

        expect(provinciaRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("busca una provincia por nombre sin importar mayusculas y minusculas", () => {
        const buenosAires = {
            nombre: "BUENOS AIRES"
        };

        provinciaRepository.obtenerTodos.mockReturnValue([
            buenosAires,
            { nombre: "CORDOBA" }
        ]);

        const resultado = service.buscarPorNombre("buenos aires");

        expect(resultado)
            .toBe(buenosAires);
    });

    test("devuelve null si la provincia buscada no existe", () => {
        provinciaRepository.obtenerTodos.mockReturnValue([
            { nombre: "BUENOS AIRES" }
        ]);

        const resultado = service.buscarPorNombre("Cordoba");

        expect(resultado)
            .toBeNull();
    });
});