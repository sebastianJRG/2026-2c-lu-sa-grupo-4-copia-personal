import { jest } from "@jest/globals";
import { ROLES } from "../../Models/rol.js";
import { ConflictError, ForbiddenError, NotFoundError } from "../../errors/AppError.js";

process.env.JWT_ACCESS_SECRET = "secreto-access-test";
process.env.JWT_REFRESH_SECRET = "secreto-refresh-test";

const { UsuarioService } = await import("../../Services/UsuarioService.js");

describe("UsuarioService.asignarPerfil", () => {
    let usuarioRepository;
    let colectivoRepository;
    let personaColaboradoraRepository;
    let service;

    function usuarioSinPerfil(rol) {
        return {
            id: "usuario-1",
            rol,
            activo: true,
            perfilId: null,
            asignarPerfil: jest.fn(function (perfilId) { this.perfilId = perfilId; }),
            asignarRefreshToken: jest.fn(function (token) { this.refreshToken = token; }),
        };
    }

    beforeEach(() => {
        usuarioRepository = {
            buscarPorId: jest.fn(),
            actualizarPerfilId: jest.fn(),
            actualizarRefreshToken: jest.fn(),
        };
        colectivoRepository = { buscarPorId: jest.fn() };
        personaColaboradoraRepository = { buscarPorId: jest.fn() };

        service = new UsuarioService(usuarioRepository, colectivoRepository, personaColaboradoraRepository);
    });

    test("asocia un colectivo creado por el mismo usuario y devuelve tokens nuevos", async () => {
        usuarioRepository.buscarPorId.mockResolvedValue(usuarioSinPerfil(ROLES.COLECTIVO));
        colectivoRepository.buscarPorId.mockResolvedValue({ id: "colectivo-1", usuarioCreador: "usuario-1" });

        const resultado = await service.asignarPerfil("usuario-1", "colectivo-1");

        expect(usuarioRepository.actualizarPerfilId).toHaveBeenCalledWith("usuario-1", "colectivo-1");
        expect(resultado.usuario.perfilId).toBe("colectivo-1");
        expect(resultado.accessToken).toEqual(expect.any(String));
        expect(resultado.refreshToken).toEqual(expect.any(String));
    });

    test("asocia una persona colaboradora creada por el mismo usuario", async () => {
        usuarioRepository.buscarPorId.mockResolvedValue(usuarioSinPerfil(ROLES.PERSONA_COLABORADORA));
        personaColaboradoraRepository.buscarPorId.mockResolvedValue({ id: "persona-1", usuarioCreador: "usuario-1" });

        await service.asignarPerfil("usuario-1", "persona-1");

        expect(usuarioRepository.actualizarPerfilId).toHaveBeenCalledWith("usuario-1", "persona-1");
    });

    test("rechaza asociar un colectivo creado por otro usuario", async () => {
        usuarioRepository.buscarPorId.mockResolvedValue(usuarioSinPerfil(ROLES.COLECTIVO));
        colectivoRepository.buscarPorId.mockResolvedValue({ id: "colectivo-ajeno", usuarioCreador: "usuario-2" });

        await expect(service.asignarPerfil("usuario-1", "colectivo-ajeno")).rejects.toBeInstanceOf(ForbiddenError);
        expect(usuarioRepository.actualizarPerfilId).not.toHaveBeenCalled();
    });

    test("rechaza asociar una persona colaboradora creada por otro usuario", async () => {
        usuarioRepository.buscarPorId.mockResolvedValue(usuarioSinPerfil(ROLES.PERSONA_COLABORADORA));
        personaColaboradoraRepository.buscarPorId.mockResolvedValue({ id: "persona-ajena", usuarioCreador: "usuario-2" });

        await expect(service.asignarPerfil("usuario-1", "persona-ajena")).rejects.toBeInstanceOf(ForbiddenError);
        expect(usuarioRepository.actualizarPerfilId).not.toHaveBeenCalled();
    });

    test("rechaza asociar un perfil sin usuario creador registrado", async () => {
        usuarioRepository.buscarPorId.mockResolvedValue(usuarioSinPerfil(ROLES.COLECTIVO));
        colectivoRepository.buscarPorId.mockResolvedValue({ id: "colectivo-viejo" });

        await expect(service.asignarPerfil("usuario-1", "colectivo-viejo")).rejects.toBeInstanceOf(ForbiddenError);
        expect(usuarioRepository.actualizarPerfilId).not.toHaveBeenCalled();
    });

    test("rechaza si el perfil no existe", async () => {
        usuarioRepository.buscarPorId.mockResolvedValue(usuarioSinPerfil(ROLES.COLECTIVO));
        colectivoRepository.buscarPorId.mockResolvedValue(null);

        await expect(service.asignarPerfil("usuario-1", "inexistente")).rejects.toBeInstanceOf(NotFoundError);
    });

    test("rechaza si el usuario ya tiene un perfil asociado", async () => {
        usuarioRepository.buscarPorId.mockResolvedValue({ ...usuarioSinPerfil(ROLES.COLECTIVO), perfilId: "colectivo-1" });

        await expect(service.asignarPerfil("usuario-1", "colectivo-2")).rejects.toBeInstanceOf(ConflictError);
    });
});
