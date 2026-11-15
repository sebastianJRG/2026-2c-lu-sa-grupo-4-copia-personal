import { jest } from "@jest/globals";
import { PostulacionService } from "../../Services/PostulacionService.js";

describe("PostulacionService", () => {
    let perfilRepository;
    let postulacionRepository;
    let service;

    beforeEach(() => {
        perfilRepository = { buscarPorId: jest.fn() };
        postulacionRepository = {
            buscarConDetalle: jest.fn(),
        };
        service = new PostulacionService(perfilRepository, postulacionRepository, {}, {});
    });

    describe("obtenerPostulaciones", () => {
        test("pasa el filtro por persona colaboradora al repositorio", async () => {
            const postulaciones = [{ id: "post1" }];
            postulacionRepository.buscarConDetalle.mockResolvedValue(postulaciones);

            const resultado = await service.obtenerPostulaciones({ personaColaboradoraId: "pc1" });

            expect(resultado).toBe(postulaciones);
            expect(postulacionRepository.buscarConDetalle).toHaveBeenCalledWith({ personaColaboradoraId: "pc1" });
        });

        test("sin filtros pide todas", async () => {
            postulacionRepository.buscarConDetalle.mockResolvedValue([]);

            await service.obtenerPostulaciones();

            expect(postulacionRepository.buscarConDetalle).toHaveBeenCalledWith({});
        });
    });
});
