import { jest } from "@jest/globals";
import { PerfilService } from "../../Services/PerfilService.js";
import { NotFoundError } from "../../errors/AppError.js";
import { PersonaColaboradora } from "../../Models/personaColaboradora.js";

describe("PerfilService", () => {
    let perfilRepository;
    let habilidadRepository;
    let personaColaboradoraRepository;
    let service;

    beforeEach(() => {
        perfilRepository = { buscarPorId: jest.fn() };
        habilidadRepository = { buscarPorId: jest.fn() };
        personaColaboradoraRepository = { obtenerTodos: jest.fn() };

        service = new PerfilService(perfilRepository, habilidadRepository, personaColaboradoraRepository);
    });

    describe("obtenerColaboradoresCompatibles", () => {
        const react = { id: 1, codigo: "REACT" };
        const node = { id: 2, codigo: "NODE" };

        test("falla si el perfil no existe", () => {
            perfilRepository.buscarPorId.mockReturnValue(null);

            expect(() => service.obtenerColaboradoresCompatibles("99"))
                .toThrow(NotFoundError);
            expect(personaColaboradoraRepository.obtenerTodos).not.toHaveBeenCalled();
        });

        test("devuelve solo las personas con todas las habilidades requeridas", () => {
            const perfil = { id: 1, habilidadesRequeridas: [react, node], habilidadesOpcionales: [] };
            const completa = new PersonaColaboradora("a", "Ana", "Gomez", "OTHERS", "", [], [react, node]);
            const incompleta = new PersonaColaboradora("b", "Beto", "Diaz", "OTHERS", "", [], [react]);

            perfilRepository.buscarPorId.mockReturnValue(perfil);
            personaColaboradoraRepository.obtenerTodos.mockReturnValue([completa, incompleta]);

            const resultado = service.obtenerColaboradoresCompatibles("1");

            expect(perfilRepository.buscarPorId).toHaveBeenCalledWith(1);
            expect(resultado).toEqual([completa]);
        });
    });
});
