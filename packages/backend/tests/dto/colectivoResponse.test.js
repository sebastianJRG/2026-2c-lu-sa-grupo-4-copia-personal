import { aColectivoResponse } from "../../Dto/colectivoResponse.js";

describe("aColectivoResponse", () => {
    test("devuelve los nombres de tipo, país y provincia", () => {
        const respuesta = aColectivoResponse({
            id: "c1",
            nombre: "Cooperativa La Huella",
            descripcion: "Comedor barrial",
            tipoColectivo: { id: "t1", nombre: "COOPERATIVA" },
            pais: { id: "p1", nombre: "ARGENTINA" },
            provincia: { id: "pr1", nombre: "BUENOS AIRES" },
            ciudad: "La Plata",
            proyectos: [],
        });

        expect(respuesta).toEqual({
            id: "c1",
            nombre: "Cooperativa La Huella",
            descripcion: "Comedor barrial",
            tipoColectivo: "COOPERATIVA",
            pais: "ARGENTINA",
            provincia: "BUENOS AIRES",
            ciudad: "La Plata",
        });
    });

    test("sin ubicación devuelve pais, provincia y ciudad en null", () => {
        const respuesta = aColectivoResponse({
            id: "c1",
            nombre: "Cooperativa La Huella",
            tipoColectivo: { nombre: "COOPERATIVA" },
        });

        expect(respuesta.pais).toBeNull();
        expect(respuesta.provincia).toBeNull();
        expect(respuesta.ciudad).toBeNull();
        expect(respuesta.descripcion).toBe("");
    });
});
