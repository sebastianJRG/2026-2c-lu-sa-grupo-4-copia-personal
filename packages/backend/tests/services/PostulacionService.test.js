import { jest } from "@jest/globals";
import { PostulacionService } from "../../Services/PostulacionService.js";
import { Postulacion } from "../../Models/postulacion.js";
import { EstadoPostulacion } from "../../Models/estadoPostulacion.js";
import { OrigenBaja } from "../../Models/origenBaja.js";
import { ConflictError, NotFoundError } from "../../errors/AppError.js";

describe("PostulacionService", () => {
    let perfilRepository;
    let postulacionRepository;
    let service;

    beforeEach(() => {
        perfilRepository = { buscarPorId: jest.fn() };
        postulacionRepository = {
            buscarPorId: jest.fn(),
            buscarConDetalle: jest.fn(),
            actualizar: jest.fn(async (postulacion) => postulacion),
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

    describe("baja", () => {
        const postulacionCon = (estado) => {
            const postulacion = new Postulacion(false, "pc1", "perf1");
            postulacion.estado = estado;
            return postulacion;
        };

        test("da de baja la postulación y la guarda", async () => {
            postulacionRepository.buscarPorId.mockResolvedValue(postulacionCon(EstadoPostulacion.ACEPTADA));

            const resultado = await service.actualizarEstadoPostulacion(
                "post1", EstadoPostulacion.BAJA, OrigenBaja.PERSONA_COLABORADORA);

            expect(resultado.estado).toBe(EstadoPostulacion.BAJA);
            expect(resultado.origenBaja).toBe(OrigenBaja.PERSONA_COLABORADORA);
            expect(resultado.fechaBaja).toBeInstanceOf(Date);
            expect(postulacionRepository.actualizar).toHaveBeenCalledWith(resultado);
        });

        test("la baja no pasa por el control de cupo del perfil", async () => {
            postulacionRepository.buscarPorId.mockResolvedValue(postulacionCon(EstadoPostulacion.ACEPTADA));

            await service.actualizarEstadoPostulacion("post1", EstadoPostulacion.BAJA, OrigenBaja.COLECTIVO);

            expect(perfilRepository.buscarPorId).not.toHaveBeenCalled();
        });

        test("falla con NotFoundError si la postulación no existe", async () => {
            postulacionRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.actualizarEstadoPostulacion("noexiste", EstadoPostulacion.BAJA, OrigenBaja.COLECTIVO))
                .rejects.toThrow(NotFoundError);
        });

        test("falla con ConflictError si la transición no está permitida y no guarda", async () => {
            postulacionRepository.buscarPorId.mockResolvedValue(postulacionCon(EstadoPostulacion.RECHAZADA));

            await expect(service.actualizarEstadoPostulacion("post1", EstadoPostulacion.BAJA, OrigenBaja.PERSONA_COLABORADORA))
                .rejects.toThrow(ConflictError);
            expect(postulacionRepository.actualizar).not.toHaveBeenCalled();
        });
    });
});
