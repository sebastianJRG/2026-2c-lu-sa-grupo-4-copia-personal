import { jest } from "@jest/globals";
import { PersonaColaboradoraService } from "../../Services/PersonaColaboradoraService.js";
import { NotFoundError } from "../../errors/AppError.js";
import { Cuenta } from "../../Models/cuenta.js";

describe("PersonaColaboradoraService", () => {
    let personaColaboradoraRepository;
    let habilidadRepository;
    let service;

    beforeEach(() => {
        personaColaboradoraRepository = {
            crear: jest.fn(),
            obtenerTodos: jest.fn()
        };

        habilidadRepository = {
            buscarPorId: jest.fn()
        };

        service = new PersonaColaboradoraService(
            personaColaboradoraRepository,
            habilidadRepository
        );
    });

    test("no permite crear una persona colaboradora si una habilidad no existe", async () => {
        habilidadRepository.buscarPorId.mockResolvedValue(null);

        const request = {
            habilidadesIds: [10],
            cuentas: []
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(habilidadRepository.buscarPorId)
            .toHaveBeenCalledWith(10);

        expect(personaColaboradoraRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea una persona colaboradora con sus habilidades y cuentas", async () => {
        const habilidad = {
            codigo: "REACT",
            titulo: "Desarrollo Web React"
        };

        habilidadRepository.buscarPorId.mockResolvedValue(habilidad);

        personaColaboradoraRepository.crear.mockImplementation(
            async persona => persona
        );

        const request = {
            nombreFantasia: "dev123",
            nombre: "Juan",
            apellido: "Perez",
            pronombres: "él",
            presentacion: "Desarrollador frontend",
            habilidadesIds: [10],
            cuentas: [
                {
                    nombreUsuario: "juan-dev",
                    tipoCuenta: "GITHUB"
                }
            ],
            mediosContacto: []
        };

        const resultado = await service.crear(request);

        expect(habilidadRepository.buscarPorId)
            .toHaveBeenCalledWith(10);

        expect(personaColaboradoraRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado.nombreFantasia)
            .toBe("dev123");

        expect(resultado.habilidades)
            .toContain(habilidad);

        expect(resultado.cuentas[0])
            .toBeInstanceOf(Cuenta);
    });

    test("no crea la persona si alguna de sus habilidades no existe", async () => {
        const habilidadReact = { codigo: "REACT" };

        habilidadRepository.buscarPorId
            .mockResolvedValueOnce(habilidadReact)
            .mockResolvedValueOnce(null);

        const request = {
            habilidadesIds: [1, 999],
            cuentas: []
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(habilidadRepository.buscarPorId)
            .toHaveBeenCalledWith(1);

        expect(habilidadRepository.buscarPorId)
            .toHaveBeenCalledWith(999);

        expect(personaColaboradoraRepository.crear)
            .not.toHaveBeenCalled();
    });
});