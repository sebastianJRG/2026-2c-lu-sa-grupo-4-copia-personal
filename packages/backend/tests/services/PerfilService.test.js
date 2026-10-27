import { jest } from "@jest/globals";
import { PerfilService } from "../../Services/PerfilService.js";
import { NotFoundError } from "../../errors/AppError.js";
import { PersonaColaboradora } from "../../Models/personaColaboradora.js";
import { Perfil } from "../../Models/perfil.js";

describe("PerfilService", () => {
    let perfilRepository;
    let habilidadRepository;
    let proyectoRepository;
    let personaColaboradoraRepository;
    let service;

    beforeEach(() => {
        perfilRepository = { buscarPorId: jest.fn(), crear: jest.fn(), obtenerTodos: jest.fn(), actualizar: jest.fn()};
        habilidadRepository = { buscarPorId: jest.fn() };
        proyectoRepository = { buscarPorId: jest.fn(), actualizar: jest.fn() };
        personaColaboradoraRepository = { obtenerTodos: jest.fn() };

        service = new PerfilService(
            perfilRepository, 
            habilidadRepository, 
            proyectoRepository,
            personaColaboradoraRepository,
        );
    });

    describe("obtenerColaboradoresCompatibles", () => {
        const react = { id: "h1", codigo: "REACT" };
        const node = { id: "h2", codigo: "NODE" };

        test("falla si el perfil no existe", async () => {
            perfilRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerColaboradoresCompatibles("noexiste"))
                .rejects.toThrow(NotFoundError);
            expect(personaColaboradoraRepository.obtenerTodos).not.toHaveBeenCalled();
        });

        test("devuelve solo las personas con todas las habilidades requeridas", async () => {
            const perfil = { id: "p1", habilidadesRequeridas: [react, node], habilidadesOpcionales: [] };
            const completa = new PersonaColaboradora("a", "Ana", "Gomez", "OTHERS", "", [], [react, node]);
            const incompleta = new PersonaColaboradora("b", "Beto", "Diaz", "OTHERS", "", [], [react]);

            perfilRepository.buscarPorId.mockResolvedValue(perfil);
            personaColaboradoraRepository.obtenerTodos.mockResolvedValue([completa, incompleta]);

            const resultado = await service.obtenerColaboradoresCompatibles("p1");

            expect(perfilRepository.buscarPorId).toHaveBeenCalledWith("p1");
            expect(resultado).toEqual([completa]);
        });
    });

    describe("crear perfiles", () => {

        test("crear perfil sin habilidad requerida valida", async () => {
            const react = { id: "h1", codigo: "REACT" };
            const perfil = { id: "p1", habilidadesRequeridas: [react], habilidadesOpcionales: [] };

            habilidadRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.crear(perfil)).rejects.toThrow(NotFoundError);
        });

        test("crear perfil sin habilidad opcional valida", async () => {
            const react = { id: "h1", codigo: "REACT" };
            const node = { id: "h2", codigo: "NODE" };
            const perfil = { id: "p1", habilidadesRequeridas: ["h1"], habilidadesOpcionales: ["h2"] };

            habilidadRepository.buscarPorId.mockResolvedValueOnce(react).mockResolvedValueOnce(null);

            await expect(service.crear(perfil)).rejects.toThrow(NotFoundError);
        });

        test("crear perfil", async () => {
            const react = { id: "h1", codigo: "REACT" };
            const perfil = { id: "p1", habilidadesRequeridas: ["h1"], habilidadesOpcionales: [] };

            habilidadRepository.buscarPorId.mockResolvedValue(react);
            perfilRepository.crear.mockResolvedValue(perfil);

            await expect(service.crear(perfil)).resolves.toEqual(perfil);
        });

        test("obtener perfiles", async () => {
            const perfil1 = { id: "p1", habilidadesRequeridas: ["h1"], habilidadesOpcionales: [] };
            const perfil2 = { id: "p2", habilidadesRequeridas: ["h1"], habilidadesOpcionales: [] };

            perfilRepository.obtenerTodos.mockResolvedValue([perfil1, perfil2]);

            await expect(service.obtenerPerfiles()).resolves.toEqual([perfil1, perfil2]);
        });

        test("actualizar perfil", async () => {
            const perfil = {
                id: "p1",
                nombre: "Desarrollador Full Stack",
                descripcion: "Buscamos un perfil proactivo para colaborar en el desarrollo y mantenimiento del MVP de la plataforma",
                unidadCompromiso: "HORAS_TOTALES",
                cantidadHoras: 20,
                modalidadesColaboracion: ["GRATUITA"],
                habilidadesRequeridas: ["h1"],
                habilidadesOpcionales: []
            };

            perfilRepository.buscarPorId.mockResolvedValue(perfil);

            perfilRepository.actualizar.mockResolvedValue(perfil);

            await expect(service.actualizar("p1", perfil)).resolves.toEqual(perfil);
        });

        test("actualizar perfil inexistente", async () => {
            const perfil = { id: "p1", habilidadesRequeridas: ["h1"], habilidadesOpcionales: [] };

            perfilRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.actualizar("p1", perfil)).rejects.toThrow(NotFoundError);
        });
    });
});
