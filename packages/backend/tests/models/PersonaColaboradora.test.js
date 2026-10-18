import { PersonaColaboradora } from "../../Models/personaColaboradora.js";

const react = { id: 1, codigo: "REACT" };
const node = { id: 2, codigo: "NODE" };
const python = { id: 3, codigo: "PYTHON" };

const crearPersona = (habilidades) =>
    new PersonaColaboradora("dev", "Juan", "Perez", "OTHERS", "", [], habilidades);

const perfilQueRequiere = (...habilidadesRequeridas) => ({ habilidadesRequeridas, habilidadesOpcionales: [] });

describe("PersonaColaboradora", () => {

    describe("cumplePerfil", () => {
        test("cumple el perfil si tiene todas las habilidades requeridas", () => {
            const persona = crearPersona([react, node, python]);

            expect(persona.cumplePerfil(perfilQueRequiere(react, node))).toBe(true);
        });

        test("no cumple el perfil si le falta alguna habilidad requerida", () => {
            const persona = crearPersona([react]);

            expect(persona.cumplePerfil(perfilQueRequiere(react, node))).toBe(false);
        });

        test("compara habilidades por codigo y no por referencia", () => {
            const persona = crearPersona([{ codigo: "REACT" }]);

            expect(persona.cumplePerfil(perfilQueRequiere({ codigo: "REACT" }))).toBe(true);
        });
    });

    describe("puedeSerContactada", () => {
        test("puede ser contactada si acepta mensajeria interna", () => {
            const persona = crearPersona([]);
            persona.aceptaMensajeriaInterna = true;

            expect(persona.puedeSerContactada()).toBe(true);
        });

        test("no puede ser contactada si no acepta mensajeria interna", () => {
            const persona = crearPersona([]);
            persona.aceptaMensajeriaInterna = false;

            expect(persona.puedeSerContactada()).toBe(false);
        });

        test("no puede ser contactada si no indico preferencia", () => {
            expect(crearPersona([]).puedeSerContactada()).toBe(false);
        });
    });

    describe("recibirNotificacion", () => {
        test("agrega la notificacion a las recibidas", () => {
            const persona = crearPersona([]);
            const notificacion = { contenido: "Hola" };

            persona.recibirNotificacion(notificacion);

            expect(persona.notificacionesRecibidas).toEqual([notificacion]);
        });
    });
});
