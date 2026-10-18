import { jest } from "@jest/globals";
import { PersonaColaboradoraService } from "../../Services/PersonaColaboradoraService.js";
import { NotFoundError } from "../../errors/AppError.js";
import { Cuenta } from "../../Models/cuenta.js";
import { MedioContacto } from "../../Models/medioContacto.js";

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
            cuentas: [],
            mediosContacto: [],
            aceptaMensajeriaInterna: false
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
            mediosContacto: [],
            aceptaMensajeriaInterna: false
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
            cuentas: [],
            mediosContacto: [],
            aceptaMensajeriaInterna: false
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

    test("crea una persona colaboradora con sus medios de contacto", () => {
        const habilidad = {
            codigo: "NODE",
            titulo: "Node.js"
        };

        habilidadRepository.buscarPorId.mockReturnValue(habilidad);

        personaColaboradoraRepository.crear.mockImplementation(
            persona => persona
        );

        const request = {
            nombreFantasia: "backendDev",
            nombre: "Juan",
            apellido: "Perez",
            pronombres: "HE/HIM",
            presentacion: "Desarrollador backend",
            habilidadesIds: [1],
            cuentas: [],
            mediosContacto: [
                {
                    tipo: "EMAIL",
                    valor: "juan@email.com"
                },
                {
                    tipo: "WHATSAPP",
                    valor: "+5491112345678"
                }
            ],
            aceptaMensajeriaInterna: true
        };

        const resultado = service.crear(request);

        expect(resultado.mediosContacto).toHaveLength(2);

        expect(resultado.mediosContacto[0])
            .toBeInstanceOf(MedioContacto);

        expect(resultado.mediosContacto[0].tipo)
            .toBe("EMAIL");

        expect(resultado.mediosContacto[0].valor)
            .toBe("juan@email.com");

        expect(resultado.aceptaMensajeriaInterna)
            .toBe(true);

        expect(personaColaboradoraRepository.crear)
            .toHaveBeenCalledTimes(1);
    });

    test("permite crear una persona colaboradora sin medios de contacto", () => {
        personaColaboradoraRepository.crear.mockImplementation(
            persona => persona
        );

        const request = {
            nombreFantasia: "sinContacto",
            nombre: "Ana",
            apellido: "Lopez",
            pronombres: "SHE/HER",
            presentacion: "",
            habilidadesIds: [],
            cuentas: [],
            mediosContacto: [],
            aceptaMensajeriaInterna: false
        };

        const resultado = service.crear(request);

        expect(resultado.mediosContacto)
            .toEqual([]);

        expect(resultado.aceptaMensajeriaInterna)
            .toBe(false);

        expect(personaColaboradoraRepository.crear)
            .toHaveBeenCalledTimes(1);
    });
});