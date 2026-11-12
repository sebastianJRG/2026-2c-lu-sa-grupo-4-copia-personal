import { jest } from "@jest/globals";
import { ColectivoService } from "../../Services/ColectivoService.js";
import { NotFoundError } from "../../errors/AppError.js";
import { TipoColectivo } from "../../Models/tipoColectivo.js";
import { Pais } from "../../Models/pais.js";
import { Provincia } from "../../Models/provincia.js";
import { Colectivo } from "../../Models/colectivo.js";

describe("ColectivoService", () => {
    let colectivoRepository;
    let paisService;
    let provinciaService;
    let tipoColectivoService;
    let postulacionRepository;
    let service;

    beforeEach(() => {
        colectivoRepository = {
            crear: jest.fn(),
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
        };

        postulacionRepository = {
            buscarConDetalle: jest.fn(),
        };

        paisService = {
            buscarPorNombre: jest.fn(),
        };

        provinciaService = {
            buscarPorNombre: jest.fn(),
        };

        tipoColectivoService = {
            buscarPorNombre: jest.fn(),
        };

        service = new ColectivoService(
            colectivoRepository,
            paisService,
            provinciaService,
            tipoColectivoService,
            postulacionRepository
        );
    });

    test("crea un colectivo con su tipo y ubicación", async () => {

        const tipoColectivo = {
            nombre: "ONG"
        };

        const pais = {
            nombre: "ARGENTINA"
        };

        const provincia = {
            nombre: "BUENOS AIRES"
        };

        tipoColectivoService.buscarPorNombre.mockResolvedValue(tipoColectivo);
        paisService.buscarPorNombre.mockResolvedValue(pais);
        provinciaService.buscarPorNombre.mockResolvedValue(provincia);

        colectivoRepository.crear.mockImplementation(
            async colectivo => colectivo
        );

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        const resultado = await service.crear(request);

        expect(tipoColectivoService.buscarPorNombre)
            .toHaveBeenCalledWith("ONG");

        expect(paisService.buscarPorNombre)
            .toHaveBeenCalledWith("Argentina");

        expect(provinciaService.buscarPorNombre)
            .toHaveBeenCalledWith("Buenos Aires");

        expect(colectivoRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado.tipoColectivo)
            .toBe(tipoColectivo);

        expect(resultado.pais)
            .toBe(pais);

        expect(resultado.provincia)
            .toBe(provincia);
    });

    test("lanza NotFoundError si el tipo de colectivo no existe", async () => {
        tipoColectivoService.buscarPorNombre.mockResolvedValue(null);

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(tipoColectivoService.buscarPorNombre)
            .toHaveBeenCalledWith("ONG");

        expect(colectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("lanza NotFoundError si el pais no existe", async () => {
        tipoColectivoService.buscarPorNombre.mockResolvedValue({
            nombre: "ONG"
        });

        paisService.buscarPorNombre.mockResolvedValue(null);

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(paisService.buscarPorNombre)
            .toHaveBeenCalledWith("Argentina");

        expect(colectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("lanza NotFoundError si la provincia no existe", async () => {
        tipoColectivoService.buscarPorNombre.mockResolvedValue({
            nombre: "ONG"
        });

        paisService.buscarPorNombre.mockResolvedValue({
            nombre: "ARGENTINA"
        });

        provinciaService.buscarPorNombre.mockResolvedValue(null);

        const request = {
            nombre: "Fundación Ejemplo",
            descripcion: "Colectivo de prueba",
            tipoColectivo: "ONG",
            pais: "Argentina",
            provincia: "Buenos Aires",
            ciudad: "La Plata"
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(provinciaService.buscarPorNombre)
            .toHaveBeenCalledWith("Buenos Aires");

        expect(colectivoRepository.crear)
            .not.toHaveBeenCalled();
    });

    describe("obtenerPostulaciones", () => {
        test("busca con detalle las postulaciones de los perfiles de todos los proyectos del colectivo", async () => {
            const colectivo = new Colectivo("ONG", "", "ONG", "Argentina", "CABA", "Palermo");
            colectivo.proyectos = [{ perfiles: ["perf1"] }, { perfiles: ["perf2", "perf3"] }];
            const postulaciones = [{ id: "post1" }];
            colectivoRepository.buscarPorId.mockResolvedValue(colectivo);
            postulacionRepository.buscarConDetalle.mockResolvedValue(postulaciones);

            const resultado = await service.obtenerPostulaciones("c1");

            expect(resultado).toBe(postulaciones);
            expect(postulacionRepository.buscarConDetalle).toHaveBeenCalledWith({
                perfilesIds: ["perf1", "perf2", "perf3"],
            });
        });

        test("falla con NotFoundError si el colectivo no existe", async () => {
            colectivoRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerPostulaciones("noexiste")).rejects.toThrow(NotFoundError);
            expect(postulacionRepository.buscarConDetalle).not.toHaveBeenCalled();
        });
    });
});
