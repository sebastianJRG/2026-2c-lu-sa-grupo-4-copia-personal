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

    test("crea un tipo de colectivo y normaliza el nombre a mayusculas", async () => {
        tipoColectivoRepository.obtenerTodos.mockResolvedValue([]);

        tipoColectivoRepository.crear.mockImplementation(
            async tipoColectivo => tipoColectivo
        );

        const request = {
            nombre: "Fundacion"
        };

        const resultado = await service.crear(request);

        expect(tipoColectivoRepository.obtenerTodos)
            .toHaveBeenCalledTimes(1);

        expect(tipoColectivoRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado)
            .toBeInstanceOf(TipoColectivo);

        expect(resultado.nombre)
            .toBe("FUNDACION");
    });

    test("lanza ConflictError si el tipo de colectivo ya existe", async () => {
        tipoColectivoRepository.obtenerTodos.mockResolvedValue([
            { nombre: "FUNDACION" }
        ]);

        const request = {
            nombre: "Fundacion"
        };

        await expect(service.crear(request))
            .rejects.toThrow(ConflictError);

        expect(tipoColectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("busca un tipo de colectivo por nombre sin importar mayusculas y minusculas", async () => {
        const fundacion = {
            nombre: "FUNDACION"
        };

        tipoColectivoRepository.obtenerTodos.mockResolvedValue([
            fundacion,
            { nombre: "ONG" }
        ]);

        const resultado = await service.buscarPorNombre("fundacion");

        expect(resultado)
            .toBe(fundacion);
    });

    test("devuelve null si el tipo de colectivo buscado no existe", async () => {
        tipoColectivoRepository.obtenerTodos.mockResolvedValue([
            { nombre: "FUNDACION" }
        ]);

        const resultado = await service.buscarPorNombre("ONG");

        expect(resultado)
            .toBeNull();
    });
});