import { jest } from "@jest/globals";
import { PersonaColaboradoraService } from "../../Services/PersonaColaboradoraService.js";
import { BadRequestError, ForbiddenError, NotFoundError } from "../../errors/AppError.js";
import { Colectivo } from "../../Models/colectivo.js";
import { EstadoPostulacion } from "../../Models/estadoPostulacion.js";
import { Cuenta } from "../../Models/cuenta.js";
import { MedioContacto } from "../../Models/medioContacto.js";
import { PersonaColaboradora } from "../../Models/personaColaboradora.js";
import { Proyecto } from "../../Models/proyecto.js";

describe("PersonaColaboradoraService", () => {
    let personaColaboradoraRepository;
    let habilidadRepository;
    let proyectoRepository;
    let colectivoRepository;
    let postulacionRepository;
    let service;

    beforeEach(() => {
        personaColaboradoraRepository = {
            crear: jest.fn(),
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            actualizar: jest.fn()
        };

        habilidadRepository = {
            buscarPorId: jest.fn()
        };

        proyectoRepository = {
            obtenerTodosConUbicacion: jest.fn()
        };

        colectivoRepository = {
            buscarPorId: jest.fn()
        };

        postulacionRepository = {
            buscarPorFiltro: jest.fn()
        };

        service = new PersonaColaboradoraService(
            personaColaboradoraRepository,
            habilidadRepository,
            proyectoRepository,
            postulacionRepository,
            colectivoRepository
        );
    });

    test("no permite crear una persona colaboradora si una habilidad no existe", async () => {
        habilidadRepository.buscarPorId.mockResolvedValue(null);

        const request = {
            habilidadesIds: [10],
            cuentas: [],
            mediosContacto: [],
            aceptaMensajeriaInterna: false
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(habilidadRepository.buscarPorId)
            .toHaveBeenCalledWith(10);

        expect(personaColaboradoraRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea una persona colaboradora con sus habilidades y cuentas", async () => {
        const habilidad = {
            codigo: "REACT",
            titulo: "Desarrollo Web React"
        };

        habilidadRepository.buscarPorId.mockResolvedValue(habilidad);

        personaColaboradoraRepository.crear.mockImplementation(
            async persona => persona
        );

        const request = {
            nombreFantasia: "dev123",
            nombre: "Juan",
            apellido: "Perez",
            pronombres: "él",
            presentacion: "Desarrollador frontend",
            habilidadesIds: [10],
            cuentas: [
                {
                    nombreUsuario: "juan-dev",
                    tipoCuenta: "GITHUB"
                }
            ],
            mediosContacto: [],
            aceptaMensajeriaInterna: false
        };

        const resultado = await service.crear(request);

        expect(habilidadRepository.buscarPorId)
            .toHaveBeenCalledWith(10);

        expect(personaColaboradoraRepository.crear)
            .toHaveBeenCalledTimes(1);

        expect(resultado.nombreFantasia)
            .toBe("dev123");

        expect(resultado.habilidades)
            .toContain(habilidad);

        expect(resultado.cuentas[0])
            .toBeInstanceOf(Cuenta);
    });

    test("no crea la persona si alguna de sus habilidades no existe", async () => {
        const habilidadReact = { codigo: "REACT" };

        habilidadRepository.buscarPorId
            .mockResolvedValueOnce(habilidadReact)
            .mockResolvedValueOnce(null);

        const request = {
            habilidadesIds: [1, 999],
            cuentas: [],
            mediosContacto: [],
            aceptaMensajeriaInterna: false
        };

        await expect(service.crear(request))
            .rejects.toThrow(NotFoundError);

        expect(habilidadRepository.buscarPorId)
            .toHaveBeenCalledWith(1);

        expect(habilidadRepository.buscarPorId)
            .toHaveBeenCalledWith(999);

        expect(personaColaboradoraRepository.crear)
            .not.toHaveBeenCalled();
    });

    test("crea una persona colaboradora con sus medios de contacto", async () => {
        const habilidad = {
            codigo: "NODE",
            titulo: "Node.js"
        };

        habilidadRepository.buscarPorId.mockReturnValue(habilidad);

        personaColaboradoraRepository.crear.mockImplementation(
            persona => persona
        );

        const request = {
            nombreFantasia: "backendDev",
            nombre: "Juan",
            apellido: "Perez",
            pronombres: "HE/HIM",
            presentacion: "Desarrollador backend",
            habilidadesIds: [1],
            cuentas: [],
            mediosContacto: [
                {
                    tipo: "EMAIL",
                    valor: "juan@email.com"
                },
                {
                    tipo: "WHATSAPP",
                    valor: "+5491112345678"
                }
            ],
            aceptaMensajeriaInterna: true
        };

        const resultado = await service.crear(request);

        expect(resultado.mediosContacto).toHaveLength(2);

        expect(resultado.mediosContacto[0])
            .toBeInstanceOf(MedioContacto);

        expect(resultado.mediosContacto[0].tipo)
            .toBe("EMAIL");

        expect(resultado.mediosContacto[0].valor)
            .toBe("juan@email.com");

        expect(resultado.aceptaMensajeriaInterna)
            .toBe(true);

        expect(personaColaboradoraRepository.crear)
            .toHaveBeenCalledTimes(1);
    });

    test("permite crear una persona colaboradora sin medios de contacto", async () => {
        personaColaboradoraRepository.crear.mockImplementation(
            persona => persona
        );

        const request = {
            nombreFantasia: "sinContacto",
            nombre: "Ana",
            apellido: "Lopez",
            pronombres: "SHE/HER",
            presentacion: "",
            habilidadesIds: [],
            cuentas: [],
            mediosContacto: [],
            aceptaMensajeriaInterna: false
        };

        const resultado = await service.crear(request);

        expect(resultado.mediosContacto)
            .toEqual([]);

        expect(resultado.aceptaMensajeriaInterna)
            .toBe(false);

        expect(personaColaboradoraRepository.crear)
            .toHaveBeenCalledTimes(1);
    });

    describe("obtenerProyectosCompatibles", () => {
        const react = { id: "h1", codigo: "REACT" };
        const node = { id: "h2", codigo: "NODE" };
        const perfilFront = { id: "p1", nombre: "Frontend", habilidadesRequeridas: [react] };
        const perfilFullstack = { id: "p2", nombre: "Fullstack", habilidadesRequeridas: [react, node] };
        const colectivo = { id: "c1", nombre: "ONG" };

        const crearProyecto = (id, perfiles) => {
            const proyecto = new Proyecto("titulo", "descripcion", new Date(), null, colectivo, perfiles);
            proyecto.id = id;
            return proyecto;
        };

        test("falla si la persona colaboradora no existe", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerProyectosCompatibles("noexiste"))
                .rejects.toThrow(NotFoundError);
            expect(proyectoRepository.obtenerTodosConUbicacion).not.toHaveBeenCalled();
        });

        test("devuelve los proyectos abiertos con al menos un perfil compatible y cuales perfiles lo son", async () => {
            const persona = new PersonaColaboradora("dev", "Juan", "Perez", "OTHERS", "", [], [react]);
            const compatible = crearProyecto("py1", [perfilFront, perfilFullstack]);
            const incompatible = crearProyecto("py2", [perfilFullstack]);
            const cerrado = crearProyecto("py3", [perfilFront]);
            cerrado.cerrar();

            personaColaboradoraRepository.buscarPorId.mockResolvedValue(persona);
            proyectoRepository.obtenerTodosConUbicacion.mockResolvedValue([compatible, incompatible, cerrado]);

            const resultado = await service.obtenerProyectosCompatibles("pc1");

            expect(personaColaboradoraRepository.buscarPorId).toHaveBeenCalledWith("pc1");
            expect(resultado).toEqual([{ proyecto: compatible, perfilesCompatibles: [perfilFront] }]);
        });
    });

    describe("obtenerPorId", () => {
        test("devuelve la persona colaboradora", async () => {
            const persona = new PersonaColaboradora("dev", "Juan", "Perez", "OTHERS", "", [], []);
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(persona);

            await expect(service.obtenerPorId("pc1")).resolves.toBe(persona);
            expect(personaColaboradoraRepository.buscarPorId).toHaveBeenCalledWith("pc1");
        });

        test("falla con NotFoundError si no existe", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerPorId("noexiste")).rejects.toThrow(NotFoundError);
        });
    });

    describe("obtenerContacto", () => {
        const medios = [new MedioContacto("EMAIL", "juan@email.com")];
        let persona;
        let colectivo;

        beforeEach(() => {
            persona = new PersonaColaboradora("dev", "Juan", "Perez", "OTHERS", "", [], [], medios, true);
            persona.id = "pc1";

            colectivo = new Colectivo("ONG", "", "ONG", "Argentina", "CABA", "Palermo");
            colectivo.id = "c1";
            colectivo.proyectos = [{ perfiles: ["perf1", "perf2"] }, { perfiles: ["perf3"] }];

            personaColaboradoraRepository.buscarPorId.mockResolvedValue(persona);
            colectivoRepository.buscarPorId.mockResolvedValue(colectivo);
        });

        test("devuelve los medios de contacto si el colectivo tiene una postulación aceptada de la persona", async () => {
            postulacionRepository.buscarPorFiltro.mockResolvedValue([{ id: "post1" }]);

            const resultado = await service.obtenerContacto("pc1", "c1");

            expect(resultado).toEqual(medios);
            expect(postulacionRepository.buscarPorFiltro).toHaveBeenCalledWith({
                personaColaboradoraId: "pc1",
                estado: EstadoPostulacion.ACEPTADA,
                perfilId: { $in: ["perf1", "perf2", "perf3"] },
            });
        });

        test("falla con ForbiddenError si el colectivo no tiene postulaciones aceptadas de la persona", async () => {
            postulacionRepository.buscarPorFiltro.mockResolvedValue([]);

            await expect(service.obtenerContacto("pc1", "c1")).rejects.toThrow(ForbiddenError);
        });

        test("falla con BadRequestError si no se indica el colectivo", async () => {
            await expect(service.obtenerContacto("pc1", undefined)).rejects.toThrow(BadRequestError);
            expect(personaColaboradoraRepository.buscarPorId).not.toHaveBeenCalled();
        });

        test("falla con NotFoundError si la persona no existe", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerContacto("noexiste", "c1")).rejects.toThrow(NotFoundError);
            expect(postulacionRepository.buscarPorFiltro).not.toHaveBeenCalled();
        });

        test("falla con NotFoundError si el colectivo no existe", async () => {
            colectivoRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.obtenerContacto("pc1", "noexiste")).rejects.toThrow(NotFoundError);
            expect(postulacionRepository.buscarPorFiltro).not.toHaveBeenCalled();
        });
    });

    describe("actualizar", () => {
        const react = { id: "h1", titulo: "Desarrollo Web React", codigo: "desarrollo_web_react" };
        const node = { id: "h2", titulo: "Desarrollo Backend Node", codigo: "desarrollo_backend_node" };
        let persona;

        beforeEach(() => {
            persona = {
                id: "p1",
                nombreFantasia: "riso",
                nombre: null,
                apellido: null,
                pronombres: "OTHERS",
                presentacion: "Presentación vieja",
                cuentas: [new Cuenta("riso-dev", "GITHUB")],
                habilidades: [react],
                mediosContacto: [new MedioContacto("EMAIL", "riso@mail.com")],
                aceptaMensajeriaInterna: false,
            };
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(persona);
            personaColaboradoraRepository.actualizar.mockImplementation(async (p) => p);
        });

        test("actualiza la presentación sin tocar lo demás", async () => {
            const resultado = await service.actualizar("p1", { presentacion: "Nueva presentación" });

            expect(resultado.presentacion).toBe("Nueva presentación");
            expect(resultado.habilidades).toEqual([react]);
            expect(resultado.cuentas).toHaveLength(1);
            expect(habilidadRepository.buscarPorId).not.toHaveBeenCalled();
            expect(personaColaboradoraRepository.actualizar).toHaveBeenCalledWith(persona);
        });

        test("reemplaza las habilidades por las nuevas", async () => {
            habilidadRepository.buscarPorId.mockResolvedValue(node);

            const resultado = await service.actualizar("p1", { habilidadesIds: ["h2"] });

            expect(habilidadRepository.buscarPorId).toHaveBeenCalledWith("h2");
            expect(resultado.habilidades).toEqual([node]);
        });

        test("reemplaza las cuentas y los medios de contacto", async () => {
            const resultado = await service.actualizar("p1", {
                cuentas: [{ nombreUsuario: "riso-lab", tipoCuenta: "GITLAB" }],
                mediosContacto: [{ tipo: "WHATSAPP", valor: "1122334455" }, { tipo: "SMS", valor: "1122334455" }],
            });

            expect(resultado.cuentas).toEqual([new Cuenta("riso-lab", "GITLAB")]);
            expect(resultado.mediosContacto).toEqual([
                new MedioContacto("WHATSAPP", "1122334455"),
                new MedioContacto("SMS", "1122334455"),
            ]);
        });

        test("lanza NotFoundError si una habilidad no existe", async () => {
            habilidadRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.actualizar("p1", { habilidadesIds: ["inexistente"] })).rejects.toThrow(NotFoundError);
            expect(personaColaboradoraRepository.actualizar).not.toHaveBeenCalled();
        });

        test("lanza NotFoundError si la persona no existe", async () => {
            personaColaboradoraRepository.buscarPorId.mockResolvedValue(null);

            await expect(service.actualizar("inexistente", { presentacion: "X" })).rejects.toThrow(NotFoundError);
            expect(personaColaboradoraRepository.actualizar).not.toHaveBeenCalled();
        });

        test("no permite quedar sin nombre de fantasía ni nombre completo", async () => {
            await expect(service.actualizar("p1", { nombreFantasia: null }))
                .rejects.toThrow(new BadRequestError("Indicá un nombre de fantasía, o nombre y apellido"));
            expect(personaColaboradoraRepository.actualizar).not.toHaveBeenCalled();
        });

        test("permite borrar el nombre de fantasía si tiene nombre y apellido", async () => {
            const resultado = await service.actualizar("p1", { nombreFantasia: null, nombre: "Ana", apellido: "Pérez" });

            expect(resultado.nombreFantasia).toBeNull();
            expect(resultado.nombre).toBe("Ana");
            expect(resultado.apellido).toBe("Pérez");
        });
    });
});
