import { jest } from "@jest/globals";
import { PerfilService } from "../../Services/PerfilService.js";
import { NotFoundError } from "../../errors/AppError.js";
import { PersonaColaboradora } from "../../Models/personaColaboradora.js";

describe("PerfilService", () => {
    let perfilRepository;
    let habilidadRepository;
    let proyectoRepository;
    let personaColaboradoraRepository;
    let service;

    beforeEach(() => {
        perfilRepository = { buscarPorId: jest.fn() };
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
});
