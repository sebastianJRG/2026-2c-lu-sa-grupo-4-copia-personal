import { jest } from "@jest/globals";
import { ColectivoService } from "../../services/ColectivoService.js";
import { TipoColectivo } from "../../Models/tipoColectivo.js";
import { Pais } from "../../Models/pais.js";
import { Provincia } from "../../Models/provincia.js";

describe("ColectivoService", () => {
    let colectivoRepository;
    let service;

    beforeEach(() => {
        colectivoRepository = {
            crear: jest.fn(),
            obtenerTodos: jest.fn()
        };

        service = new ColectivoService(colectivoRepository);
    });

    test("crea un colectivo con su tipo y ubicación", () => {
        colectivoRepository.crear.mockImplementation(
            colectivo => colectivo
        );

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "FUNDACION",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        const resultado = service.crear(request);

        expect(colectivoRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado.nombre)
            .toBe("Fundación Ejemplo");

        expect(resultado.tipoColectivo)
            .toBeInstanceOf(TipoColectivo);

        expect(resultado.pais)
            .toBeInstanceOf(Pais);

        expect(resultado.provincia)
            .toBeInstanceOf(Provincia);
    });
});