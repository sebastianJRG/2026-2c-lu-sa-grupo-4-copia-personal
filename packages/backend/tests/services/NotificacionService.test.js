import { jest } from "@jest/globals";
import { NotificacionService } from "../../Services/NotificacionService.js";
import { NotFoundError, UnprocessableEntityError } from "../../errors/AppError.js";
import { PersonaColaboradora } from "../../Models/personaColaboradora.js";
import { Colectivo } from "../../Models/colectivo.js";

describe("NotificacionService", () => {
    let notificacionRepository;
    let personaColaboradoraRepository;
    let colectivoRepository;
    let perfilRepository;
    let service;
    let colectivo;

    const perfil = { id: 2, nombre: "Frontend" };

    const crearPersona = (aceptaMensajeriaInterna) => {
        const persona = new PersonaColaboradora("dev", "Juan", "Perez", "OTHERS", "", [], []);
        persona.id = 5;
        persona.aceptaMensajeriaInterna = aceptaMensajeriaInterna;
        return persona;
    };

    beforeEach(() => {
        colectivo = new Colectivo("ONG", "", "ONG", "Argentina", "CABA", "Palermo");
        colectivo.id = 1;

        notificacionRepository = {
            crear: jest.fn((notificacion) => Object.assign(notificacion, { id: 1 })),
        };
        personaColaboradoraRepository = { buscarPorId: jest.fn() };
        colectivoRepository = { buscarPorId: jest.fn().mockReturnValue(colectivo) };
        perfilRepository = { buscarPorId: jest.fn().mockReturnValue(perfil) };

        service = new NotificacionService(
            notificacionRepository,
            personaColaboradoraRepository,
            colectivoRepository,
            perfilRepository
        );
    });

    describe("enviar", () => {
        test("crea la notificacion y la vincula con la persona y el colectivo", () => {
            const persona = crearPersona(true);
            personaColaboradoraRepository.buscarPorId.mockReturnValue(persona);

            const resultado = service.enviar("5", { colectivoId: 1, perfilId: 2, contenido: "Hola" });

            expect(personaColaboradoraRepository.buscarPorId).toHaveBeenCalledWith(5);
            expect(notificacionRepository.crear).toHaveBeenCalledWith(resultado);
            expect(resultado).toMatchObject({
                id: 1,
                contenido: "Hola",
                colectivo,
                personaColaboradora: persona,
                perfil,
                mediosExternosUtilizados: [],
            });
            expect(persona.notificacionesRecibidas).toEqual([resultado]);
            expect(colectivo.notificacionesEnviadas).toEqual([resultado]);
        });

        test("el perfil es opcional", () => {
            personaColaboradoraRepository.buscarPorId.mockReturnValue(crearPersona(true));

            const resultado = service.enviar("5", { colectivoId: 1, contenido: "Hola" });

            expect(perfilRepository.buscarPorId).not.toHaveBeenCalled();
            expect(resultado.perfil).toBeNull();
        });

        test("no envia si la persona no acepta ser contactada", () => {
            const persona = crearPersona(false);
            personaColaboradoraRepository.buscarPorId.mockReturnValue(persona);

            expect(() => service.enviar("5", { colectivoId: 1, contenido: "Hola" }))
                .toThrow(UnprocessableEntityError);
            expect(notificacionRepository.crear).not.toHaveBeenCalled();
            expect(persona.notificacionesRecibidas).toEqual([]);
            expect(colectivo.notificacionesEnviadas).toEqual([]);
        });

        test("falla si la persona destinataria no existe", () => {
            personaColaboradoraRepository.buscarPorId.mockReturnValue(null);

            expect(() => service.enviar("99", { colectivoId: 1, contenido: "Hola" }))
                .toThrow(NotFoundError);
        });

        test("falla si el colectivo no existe", () => {
            personaColaboradoraRepository.buscarPorId.mockReturnValue(crearPersona(true));
            colectivoRepository.buscarPorId.mockReturnValue(null);

            expect(() => service.enviar("5", { colectivoId: 99, contenido: "Hola" }))
                .toThrow(NotFoundError);
            expect(notificacionRepository.crear).not.toHaveBeenCalled();
        });

        test("falla si el perfil indicado no existe", () => {
            personaColaboradoraRepository.buscarPorId.mockReturnValue(crearPersona(true));
            perfilRepository.buscarPorId.mockReturnValue(null);

            expect(() => service.enviar("5", { colectivoId: 1, perfilId: 99, contenido: "Hola" }))
                .toThrow(NotFoundError);
        });
    });

    describe("obtenerRecibidas", () => {
        test("devuelve las notificaciones recibidas por la persona", () => {
            const persona = crearPersona(true);
            personaColaboradoraRepository.buscarPorId.mockReturnValue(persona);
            service.enviar("5", { colectivoId: 1, contenido: "Hola" });

            const resultado = service.obtenerRecibidas("5");

            expect(resultado).toHaveLength(1);
            expect(resultado[0].contenido).toBe("Hola");
        });

        test("falla si la persona no existe", () => {
            personaColaboradoraRepository.buscarPorId.mockReturnValue(null);

            expect(() => service.obtenerRecibidas("99")).toThrow(NotFoundError);
        });
    });
});
