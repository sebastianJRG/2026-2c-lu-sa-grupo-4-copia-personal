import { jest } from "@jest/globals";
import { NotificacionService } from "../../Services/NotificacionService.js";
import { NotFoundError, UnprocessableEntityError } from "../../errors/AppError.js";
import { PersonaColaboradora } from "../../Models/personaColaboradora.js";
import { Colectivo } from "../../Models/colectivo.js";
import { registroExternos } from "../../Services/NotificadorExternos.js";

describe("NotificacionService", () => {
    let notificacionRepository;
    let personaColaboradoraRepository;
    let colectivoRepository;
    let perfilRepository;
    let service;
    let colectivo;

    const perfil = { id: "p2", nombre: "Frontend" };

    const crearPersona = (aceptaMensajeriaInterna) => {
        const persona = new PersonaColaboradora("dev", "Juan", "Perez", "OTHERS", "", [], [], [], aceptaMensajeriaInterna);
        persona.id = "pc5";
        return persona;
    };

    beforeEach(() => {
        registroExternos.envíos = [];
        colectivo = new Colectivo("ONG", "", "ONG", "Argentina", "CABA", "Palermo");
        colectivo.id = "c1";

        notificacionRepository = {
            crear: jest.fn(async (notificacion) => Object.assign(notificacion, { id: "n1" })),
            actualizar: jest.fn(async (notificacion) => notificacion),
            buscarPorPersonaColaboradora: jest.fn(),
            buscarPorColectivo: jest.fn(),
        };
        personaColaboradoraRepository = {
            buscarPorId: jest.fn(),
            actualizar: jest.fn(async (persona) => persona),
        };
        colectivoRepository = {
            buscarPorId: jest.fn().mockResolvedValue(colectivo),
            actualizar: jest.fn(async (colectivo) => colectivo),
        };
        perfilRepository = { buscarPorId: jest.fn().mockResolvedValue(perfil) };

        service = new NotificacionService(
            notificacionRepository,
            personaColaboradoraRepository,
            colectivoRepository,
            perfilRepository
        );
    });

    describe("enviar", () => {
        test("crea la notificacion, la vincula con la persona y el colectivo y los persiste", async () => {
            const persona = crearPersona(true);
            persona.mediosContacto = [
                { tipo: "EMAIL", valor: "juan@example.com" },
                { tipo: "WHATSAPP", valor: "5491122223333" },
                { tipo: "SMS", valor: "5491122224444" },
            ];
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(persona);

            const resultado = await service.enviar({ personaColaboradoraId: "pc5", colectivoId: "c1", perfilId: "p2", contenido: "Hola" });

            expect(personaColaboradoraRepository.buscarPorId).toHaveBeenCalledWith("pc5");
            expect(colectivoRepository.buscarPorId).toHaveBeenCalledWith("c1");
            expect(perfilRepository.buscarPorId).toHaveBeenCalledWith("p2");
            expect(notificacionRepository.crear).toHaveBeenCalledWith(resultado);
            expect(resultado).toMatchObject({
                id: "n1",
                contenido: "Hola",
                colectivo,
                personaColaboradora: persona,
                perfil,
                mediosExternosUtilizados: [
                    { tipo: "EMAIL", valor: "juan@example.com" },
                    { tipo: "WHATSAPP", valor: "5491122223333" },
                    { tipo: "SMS", valor: "5491122224444" },
                ],
            });
            expect(resultado.fecha).toBeInstanceOf(Date);
            expect(persona.notificacionesRecibidas).toEqual([resultado]);
            expect(colectivo.notificacionesEnviadas).toEqual([resultado]);
            expect(personaColaboradoraRepository.actualizar).toHaveBeenCalledWith(persona);
            expect(colectivoRepository.actualizar).toHaveBeenCalledWith(colectivo);
            expect(notificacionRepository.actualizar).toHaveBeenCalledWith(expect.objectContaining({
                mediosExternosUtilizados: expect.arrayContaining([
                    expect.objectContaining({ tipo: "EMAIL" }),
                ]),
            }));
        });

        test("envía a cada medio de contacto y lo registra en el mock", async () => {
            const persona = crearPersona(true);
            persona.mediosContacto = [
                { tipo: "EMAIL", valor: "juan@example.com" },
                { tipo: "WHATSAPP", valor: "5491122223333" },
                { tipo: "SMS", valor: "5491122224444" },
            ];
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(persona);

            await service.enviar({ personaColaboradoraId: "pc5", colectivoId: "c1", perfilId: "p2", contenido: "Hola" });

            expect(registroExternos.envíos).toEqual([
                { tipo: "EMAIL", valor: "juan@example.com", contenido: "Hola", notificacionId: "n1" },
                { tipo: "WHATSAPP", valor: "5491122223333", contenido: "Hola", notificacionId: "n1" },
                { tipo: "SMS", valor: "5491122224444", contenido: "Hola", notificacionId: "n1" },
            ]);
        });

        test("el perfil es opcional", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(crearPersona(true));

            const resultado = await service.enviar({ personaColaboradoraId: "pc5", colectivoId: "c1", contenido: "Hola" });

            expect(perfilRepository.buscarPorId).not.toHaveBeenCalled();
            expect(resultado.perfil).toBeNull();
        });

        test("no envia si la persona no acepta ser contactada", async () => {
            const persona = crearPersona(false);
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(persona);

            await expect(service.enviar({ personaColaboradoraId: "pc5", colectivoId: "c1", contenido: "Hola" }))
                .rejects.toThrow(UnprocessableEntityError);
            expect(notificacionRepository.crear).not.toHaveBeenCalled();
            expect(personaColaboradoraRepository.actualizar).not.toHaveBeenCalled();
            expect(colectivoRepository.actualizar).not.toHaveBeenCalled();
            expect(persona.notificacionesRecibidas).toEqual([]);
            expect(colectivo.notificacionesEnviadas).toEqual([]);
        });

        test("falla si la persona destinataria no existe", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.enviar({ personaColaboradoraId: "noexiste", colectivoId: "c1", contenido: "Hola" }))
                .rejects.toThrow(NotFoundError);
            expect(notificacionRepository.crear).not.toHaveBeenCalled();
        });

        test("falla si el colectivo no existe", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(crearPersona(true));
            colectivoRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.enviar({ personaColaboradoraId: "pc5", colectivoId: "noexiste", contenido: "Hola" }))
                .rejects.toThrow(NotFoundError);
            expect(notificacionRepository.crear).not.toHaveBeenCalled();
        });

        test("falla si el perfil indicado no existe", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(crearPersona(true));
            perfilRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.enviar({ personaColaboradoraId: "pc5", colectivoId: "c1", perfilId: "noexiste", contenido: "Hola" }))
                .rejects.toThrow(NotFoundError);
            expect(notificacionRepository.crear).not.toHaveBeenCalled();
        });
    });

    describe("obtenerRecibidas", () => {
        test("devuelve las notificaciones recibidas por la persona", async () => {
            const notificaciones = [{ id: "n1", contenido: "Hola" }];
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(crearPersona(true));
            notificacionRepository.buscarPorPersonaColaboradora.mockResolvedValue(notificaciones);

            const resultado = await service.obtenerRecibidas("pc5");

            expect(notificacionRepository.buscarPorPersonaColaboradora).toHaveBeenCalledWith("pc5");
            expect(resultado).toBe(notificaciones);
        });

        test("falla si la persona no existe", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerRecibidas("noexiste")).rejects.toThrow(NotFoundError);
            expect(notificacionRepository.buscarPorPersonaColaboradora).not.toHaveBeenCalled();
        });
    });

    describe("obtenerEnviadas", () => {
        test("devuelve las notificaciones enviadas por el colectivo", async () => {
            const notificaciones = [{ id: "n1", contenido: "Hola" }];
            notificacionRepository.buscarPorColectivo.mockResolvedValue(notificaciones);

            const resultado = await service.obtenerEnviadas("c1");

            expect(colectivoRepository.buscarPorId).toHaveBeenCalledWith("c1");
            expect(notificacionRepository.buscarPorColectivo).toHaveBeenCalledWith("c1");
            expect(resultado).toBe(notificaciones);
        });

        test("falla si el colectivo no existe", async () => {
            colectivoRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerEnviadas("noexiste")).rejects.toThrow(NotFoundError);
            expect(notificacionRepository.buscarPorColectivo).not.toHaveBeenCalled();
        });

        test("no mezcla con las recibidas", async () => {
            notificacionRepository.buscarPorColectivo.mockResolvedValue([]);

            await service.obtenerEnviadas("c1");

            expect(notificacionRepository.buscarPorPersonaColaboradora).not.toHaveBeenCalled();
        });
    });
});
