import { jest } from "@jest/globals";
import { PaisService } from "../../Services/PaisService.js";
import { ConflictError } from "../../errors/AppError.js";
import { Pais } from "../../Models/pais.js";

describe("PaisService", () => {
    let paisRepository;
    let service;

    beforeEach(() => {
        paisRepository = {
            crear: jest.fn(),
            obtenerTodos: jest.fn(),
        };

        service = new PaisService(paisRepository);
    });

    test("crea un pais y normaliza el nombre a mayusculas", async () => {
        paisRepository.obtenerTodos.mockResolvedValue([]);

        paisRepository.crear.mockImplementation(
            async pais => pais
        );

        const request = {
            nombre: "Argentina"
        };

        const resultado = await service.crear(request);

        expect(paisRepository.obtenerTodos)
            .toHaveBeenCalledTimes(1);

        expect(paisRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado)
            .toBeInstanceOf(Pais);

        expect(resultado.nombre)
            .toBe("ARGENTINA");
    });

    test("lanza ConflictError si el pais ya existe", async () => {
        paisRepository.obtenerTodos.mockResolvedValue([
            { nombre: "ARGENTINA" }
        ]);

        const request = {
            nombre: "Argentina"
        };

        await expect(service.crear(request))
            .rejects.toThrow(ConflictError);

        expect(paisRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("busca un pais por nombre sin importar mayusculas y minusculas", async () => {
        const argentina = {
            nombre: "ARGENTINA"
        };

        paisRepository.obtenerTodos.mockResolvedValue([
            argentina,
            { nombre: "URUGUAY" }
        ]);

        const resultado = await service.buscarPorNombre("argentina");

        expect(resultado)
            .toBe(argentina);
    });

    test("devuelve null si el pais buscado no existe", async () => {
        paisRepository.obtenerTodos.mockResolvedValue([
            { nombre: "ARGENTINA" }
        ]);

        const resultado = await service.buscarPorNombre("Uruguay");

        expect(resultado)
            .toBeNull();
    });
});