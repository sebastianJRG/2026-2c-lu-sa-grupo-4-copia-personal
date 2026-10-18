import { jest } from "@jest/globals";
import { HabilidadService } from "../../Services/HabilidadService.js";
import { ConflictError } from "../../errors/AppError.js";

describe("HabilidadService", () => {
    let habilidadRepository;
    let service;

    beforeEach(() => {
        habilidadRepository = {
            buscarPorCodigo: jest.fn(),
            crear: jest.fn(),
            obtenerTodos: jest.fn()
        };

        service = new HabilidadService(habilidadRepository);
    });

    test("no permite crear una habilidad con un código existente", async () => {
        habilidadRepository.buscarPorCodigo.mockResolvedValue({
            codigo: "REACT"
        });

        const request = {
            titulo: "Desarrollo Web React",
            codigo: "REACT",
            descripcion: "Desarrollo de aplicaciones utilizando React"
        };

        await expect(service.crear(request))
            .rejects.toThrow(ConflictError);

        expect(habilidadRepository.buscarPorCodigo)
            .toHaveBeenCalledWith("REACT");

        expect(habilidadRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea una habilidad cuando el código no existe", async () => {
        habilidadRepository.buscarPorCodigo.mockResolvedValue(null);

        habilidadRepository.crear.mockImplementation(
            async habilidad => habilidad
        );

        const request = {
            titulo: "Desarrollo Web React",
            codigo: "REACT",
            descripcion: "Desarrollo de aplicaciones utilizando React"
        };

        const resultado = await service.crear(request);

        expect(habilidadRepository.buscarPorCodigo)
            .toHaveBeenCalledWith("REACT");

        expect(habilidadRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado.titulo)
            .toBe("Desarrollo Web React");

        expect(resultado.codigo)
            .toBe("REACT");

        expect(resultado.descripcion)
            .toBe("Desarrollo de aplicaciones utilizando React");
    });

    test("obtiene todas las habilidades del repository", async () => {
        const habilidades = [
            { codigo: "REACT" },
            { codigo: "NODE" }
        ];

        habilidadRepository.obtenerTodos.mockResolvedValue(habilidades);

        const resultado = await service.obtenerHabilidades();

        expect(habilidadRepository.obtenerTodos)
            .toHaveBeenCalledTimes(1);

        expect(resultado).toBe(habilidades);
    });
});