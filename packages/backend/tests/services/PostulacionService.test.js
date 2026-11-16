import { jest } from "@jest/globals";
import { PostulacionService } from "../../Services/PostulacionService.js";
import { ConflictError, ForbiddenError, NotFoundError, UnprocessableEntityError } from "../../errors/AppError.js";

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

    describe("crear", () => {
        let personaColaboradoraRepository;
        let proyectoRepository;
        let colaborador;
        let perfil;
        let proyecto;

        beforeEach(() => {
            colaborador = { id: "pc1", habilidades: [{ codigo: "REACT" }], agregarPostulacion: jest.fn() };
            perfil = { id: "p1", proyectoId: "pr1", habilidadesRequeridas: [{ codigo: "REACT" }], agregarPostulacion: jest.fn() };
            proyecto = {
                estaCerrado: jest.fn().mockReturnValue(false),
                busquedaAbierta: true,
                busquedaAbiertaHasta: null,
                perfiles: [{ _id: "p1" }, { _id: "p2" }],
            };

            perfilRepository.buscarPorId.mockResolvedValue(perfil);
            personaColaboradoraRepository = {
                buscarPorId: jest.fn().mockResolvedValue(colaborador),
                actualizar: jest.fn(),
            };
            proyectoRepository = { buscarPorId: jest.fn().mockResolvedValue(proyecto) };
            postulacionRepository.crear = jest.fn().mockImplementation(async (p) => ({ id: "post1", ...p }));
            postulacionRepository.buscarDePersonaEnPerfiles = jest.fn().mockResolvedValue(null);
            perfilRepository.actualizar = jest.fn();

            service = new PostulacionService(perfilRepository, postulacionRepository, personaColaboradoraRepository, proyectoRepository);
        });

        test("falla con NotFoundError si la persona colaboradora no existe", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.crear({ personaColaboradoraId: "noexiste", perfilId: "p1" }))
                .rejects.toThrow(NotFoundError);
        });

        test("falla con UnprocessableEntityError si no tiene ninguna habilidad requerida", async () => {
            colaborador.habilidades = [{ codigo: "NODE" }];

            await expect(service.crear({ personaColaboradoraId: "pc1", perfilId: "p1" }))
                .rejects.toThrow(UnprocessableEntityError);
        });

        test("falla con ConflictError si el proyecto ya está cerrado, aunque busquedaAbierta siga en true", async () => {
            proyecto.estaCerrado.mockReturnValue(true);
            proyecto.busquedaAbierta = true;

            await expect(service.crear({ personaColaboradoraId: "pc1", perfilId: "p1" }))
                .rejects.toThrow(ConflictError);

            expect(postulacionRepository.crear).not.toHaveBeenCalled();
        });

        test("falla con ConflictError si busquedaAbierta es false", async () => {
            proyecto.busquedaAbierta = false;

            await expect(service.crear({ personaColaboradoraId: "pc1", perfilId: "p1" }))
                .rejects.toThrow(ConflictError);
        });

        test.each([
            ["PENDIENTE", true],
            ["ACEPTADA", false],
            ["RECHAZADA", true],
        ])("falla con ConflictError si ya tiene una postulación %s en el proyecto (anónima: %s)", async (estado, esAnonima) => {
            postulacionRepository.buscarDePersonaEnPerfiles.mockResolvedValue({ id: "previa", estado, esAnonima });

            await expect(service.crear({ personaColaboradoraId: "pc1", perfilId: "p1", esAnonima: !esAnonima }))
                .rejects.toThrow(ConflictError);

            expect(postulacionRepository.crear).not.toHaveBeenCalled();
        });

        test("busca postulaciones previas en todos los perfiles del proyecto, excluyendo las BAJA", async () => {
            await service.crear({ personaColaboradoraId: "pc1", perfilId: "p1", esAnonima: false });

            expect(postulacionRepository.buscarDePersonaEnPerfiles).toHaveBeenCalledWith(
                "pc1",
                ["p1", "p2"],
                ["PENDIENTE", "ACEPTADA", "RECHAZADA"],
            );
        });

        test("crea la postulación cuando el proyecto está abierto y cumple la habilidad", async () => {
            const resultado = await service.crear({ personaColaboradoraId: "pc1", perfilId: "p1", esAnonima: false });

            expect(resultado.id).toBe("post1");
            expect(postulacionRepository.crear).toHaveBeenCalledTimes(1);
            expect(colaborador.agregarPostulacion).toHaveBeenCalledWith("post1");
        });
    });

    describe("actualizarEstadoPostulacion", () => {
        let postulacion;
        let proyectoRepository;

        beforeEach(() => {
            postulacion = { id: "post1", estado: "PENDIENTE", perfilId: "p1" };
            postulacionRepository.buscarPorId = jest.fn().mockResolvedValue(postulacion);
            postulacionRepository.actualizar = jest.fn().mockImplementation(async (p) => p);
            postulacionRepository.buscarPorFiltro = jest.fn().mockResolvedValue([]);
            perfilRepository.buscarPorId.mockResolvedValue({ id: "p1", proyectoId: "proy1", limiteColaboraciones: null });
            proyectoRepository = { buscarPorId: jest.fn().mockResolvedValue({ id: "proy1", colectivo: { id: "colectivo-a" } }) };
            service = new PostulacionService(perfilRepository, postulacionRepository, {}, proyectoRepository);
        });

        test("rechaza con ConflictError si el estado pedido no es ACEPTADA ni RECHAZADA", async () => {
            await expect(service.actualizarEstadoPostulacion("post1", "BAJA", "colectivo-a")).rejects.toThrow(ConflictError);
        });

        test("falla si ya está ACEPTADA y se pide ACEPTADA de nuevo", async () => {
            postulacion.estado = "ACEPTADA";
            await expect(service.actualizarEstadoPostulacion("post1", "ACEPTADA", "colectivo-a")).rejects.toThrow(ConflictError);
        });

        test("falla si ya está RECHAZADA y se pide RECHAZADA de nuevo", async () => {
            postulacion.estado = "RECHAZADA";
            await expect(service.actualizarEstadoPostulacion("post1", "RECHAZADA", "colectivo-a")).rejects.toThrow(ConflictError);
        });

        test("acepta sin problema cuando el perfil no tiene límite de colaboraciones", async () => {
            const resultado = await service.actualizarEstadoPostulacion("post1", "ACEPTADA", "colectivo-a");
            expect(resultado.estado).toBe("ACEPTADA");
            expect(postulacionRepository.buscarPorFiltro).not.toHaveBeenCalled();
        });

        test("acepta cuando hay límite pero todavía queda cupo", async () => {
            perfilRepository.buscarPorId.mockResolvedValue({ id: "p1", proyectoId: "proy1", limiteColaboraciones: 2 });
            postulacionRepository.buscarPorFiltro.mockResolvedValue([{ id: "otra" }]);

            const resultado = await service.actualizarEstadoPostulacion("post1", "ACEPTADA", "colectivo-a");

            expect(resultado.estado).toBe("ACEPTADA");
            expect(postulacionRepository.buscarPorFiltro).toHaveBeenCalledWith({ perfilId: "p1", estado: "ACEPTADA" });
        });

        test("falla con ConflictError cuando ya se alcanzó el límite de colaboraciones aceptadas", async () => {
            perfilRepository.buscarPorId.mockResolvedValue({ id: "p1", proyectoId: "proy1", limiteColaboraciones: 1 });
            postulacionRepository.buscarPorFiltro.mockResolvedValue([{ id: "ya-aceptada" }]);

            await expect(service.actualizarEstadoPostulacion("post1", "ACEPTADA", "colectivo-a")).rejects.toThrow(ConflictError);
            expect(postulacionRepository.actualizar).not.toHaveBeenCalled();
        });

        test("rechazar funciona aunque el cupo del perfil ya esté lleno", async () => {
            perfilRepository.buscarPorId.mockResolvedValue({ id: "p1", proyectoId: "proy1", limiteColaboraciones: 1 });

            const resultado = await service.actualizarEstadoPostulacion("post1", "RECHAZADA", "colectivo-a");

            expect(resultado.estado).toBe("RECHAZADA");
            expect(postulacionRepository.buscarPorFiltro).not.toHaveBeenCalled();
        });

        test("falla con ForbiddenError si la postulación es a un proyecto de otro colectivo", async () => {
            await expect(service.actualizarEstadoPostulacion("post1", "RECHAZADA", "colectivo-b")).rejects.toThrow(ForbiddenError);
            expect(postulacionRepository.actualizar).not.toHaveBeenCalled();
        });

        test("falla con NotFoundError si la postulación no existe", async () => {
            postulacionRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.actualizarEstadoPostulacion("inexistente", "ACEPTADA", "colectivo-a")).rejects.toThrow(NotFoundError);
        });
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
