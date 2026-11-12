import { aPersonaColaboradoraPropia, aPersonaColaboradoraPublica } from "../../Dto/personaColaboradoraResponse.js";

describe("personaColaboradoraResponse", () => {
    const persona = {
        id: "p1",
        nombreFantasia: "riso",
        pronombres: "OTHERS",
        presentacion: "Hola",
        aceptaMensajeriaInterna: true,
        cuentas: [{ nombreUsuario: "riso-dev", tipoCuenta: "GITHUB" }],
        habilidades: [{ id: "h1", titulo: "Desarrollo Web React", codigo: "desarrollo_web_react", descripcion: "React" }],
        mediosContacto: [{ tipo: "EMAIL", valor: "riso@mail.com" }],
        postulaciones: [],
    };

    test("la versión pública no incluye los medios de contacto", () => {
        const respuesta = aPersonaColaboradoraPublica(persona);

        expect(respuesta).not.toHaveProperty("mediosContacto");
        expect(respuesta.habilidades).toEqual([{ id: "h1", titulo: "Desarrollo Web React", codigo: "desarrollo_web_react" }]);
        expect(respuesta.cuentas).toEqual([{ nombreUsuario: "riso-dev", tipoCuenta: "GITHUB" }]);
    });

    test("la versión propia incluye los medios de contacto", () => {
        const respuesta = aPersonaColaboradoraPropia(persona);

        expect(respuesta.mediosContacto).toEqual([{ tipo: "EMAIL", valor: "riso@mail.com" }]);
    });

    test("en una persona anónima nombre y apellido vienen en null", () => {
        const respuesta = aPersonaColaboradoraPublica(persona);

        expect(respuesta.nombre).toBeNull();
        expect(respuesta.apellido).toBeNull();
        expect(respuesta.nombreFantasia).toBe("riso");
    });
});
