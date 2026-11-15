const LISTADO = { method: "GET", url: /\/proyecto(\?.*)?$/ };
const OK = [200, 304];

function primeraLlamadaResponde(respuesta) {
  let llamadas = 0;
  cy.intercept(LISTADO, (req) => {
    llamadas += 1;
    if (llamadas === 1) req.reply(respuesta);
  }).as("listado");
}

describe("Listado de proyectos", () => {
  let persona;
  let habilidad;
  let creado;
  const hasta = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  before(() => {
    cy.primeraHabilidad().then((h) => {
      habilidad = h;
      cy.crearProyectoAbierto({ habilidad, modalidad: "CON_POSIBILIDAD_CONTRATACION", hasta }).then((r) => (creado = r));
      cy.crearPersonaColaboradora({ habilidades: [h] }).then((p) => (persona = p));
    });
  });

  beforeEach(() => {
    cy.login(persona.nombreUsuario, persona.contrasenia);
  });

  const tarjetaDelProyecto = () => cy.contains("article.g4-card", creado.proyecto.titulo);

  describe("datos que vienen del backend", () => {
    it("muestra el proyecto creado, transformado para la tarjeta", () => {
      cy.intercept(LISTADO).as("listado");
      cy.visit("/");

      cy.wait("@listado").its("response.statusCode").should("be.oneOf", OK);
      cy.contains("h1", "Proyectos que buscan gente");
      cy.contains(/\d+ proyectos? abiertos?/).should("be.visible");

      const fechaVisible = new Date(hasta).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });

      tarjetaDelProyecto().within(() => {
        cy.contains(creado.colectivo.nombre);
        cy.contains(habilidad.codigo);
        cy.contains("por semana");
        cy.contains("con posibilidad de contratación");
        cy.contains(`hasta ${fechaVisible}`);
        cy.contains(hasta).should("not.exist");
        cy.contains("a", creado.proyecto.titulo).should("have.attr", "href", `/proyecto?id=${creado.proyecto.id}`);
      });
    });

    it("la búsqueda por texto deja solo los proyectos que coinciden", () => {
      cy.visit(`/?q=${encodeURIComponent(creado.proyecto.titulo)}`);

      cy.contains(`Resultados para "${creado.proyecto.titulo}"`);
      cy.get("article.g4-card").should("have.length", 1);
      tarjetaDelProyecto().should("be.visible");
    });

    it("sin coincidencias muestra el estado vacío y permite volver a ver todo", () => {
      cy.visit("/?q=zzz-no-existe-zzz");

      cy.contains('Ningún proyecto coincide con "zzz-no-existe-zzz"').should("be.visible");
      cy.contains("button", "Ver todos los proyectos").click();

      cy.location("search").should("eq", "");
      tarjetaDelProyecto().should("be.visible");
    });

    it("el filtro por modalidad se aplica en el front sin volver a pedir datos", () => {
      cy.intercept(LISTADO, cy.spy().as("pedidoListado"));
      cy.visit(`/?q=${encodeURIComponent(creado.proyecto.titulo)}`);
      tarjetaDelProyecto().should("be.visible");

      cy.get("#filtro-modalidad").select("GRATUITA");
      cy.contains("Ningún proyecto coincide").should("be.visible");

      cy.get("#filtro-modalidad").select("CON_POSIBILIDAD_CONTRATACION");
      tarjetaDelProyecto().should("be.visible");

      cy.get("@pedidoListado").should("have.been.calledOnce");
    });
  });

  describe("estados de carga y error", () => {
    it("mientras espera la respuesta muestra el skeleton", () => {
      cy.intercept(LISTADO, (req) => {
        req.on("response", (res) => res.setDelay(1500));
      }).as("listado");
      cy.visit("/");

      cy.get('[role="status"][aria-busy="true"]').should("contain", "Cargando proyectos…");
      cy.wait("@listado");
      cy.get('[aria-busy="true"]').should("not.exist");
      tarjetaDelProyecto().should("be.visible");
    });

    it("si el backend falla muestra el error y Reintentar vuelve a pedir los datos", () => {
      primeraLlamadaResponde({ statusCode: 500, body: { message: "detalle interno" } });
      cy.visit("/");

      cy.wait("@listado").its("response.statusCode").should("eq", 500);
      cy.contains("No pudimos cargar los proyectos").should("be.visible");
      cy.contains("Algo falló de nuestro lado").should("be.visible");
      cy.contains("detalle interno").should("not.exist");

      cy.contains("button", "Reintentar").click();
      cy.wait("@listado").its("response.statusCode").should("be.oneOf", OK);
      tarjetaDelProyecto().should("be.visible");
    });

    it("sin conexión con el servidor muestra un mensaje de conexión", () => {
      cy.intercept(LISTADO, { forceNetworkError: true });
      cy.visit("/");

      cy.contains("No pudimos conectarnos con el servidor").should("be.visible");
    });

    it("si el token venció, lo renueva solo y la pantalla carga igual", () => {
      primeraLlamadaResponde({ statusCode: 401, body: { message: "Token expirado" } });
      cy.intercept("POST", "**/usuario/refresh").as("refresh");
      cy.visit("/");

      cy.wait("@listado").its("response.statusCode").should("eq", 401);
      cy.wait("@refresh").its("response.statusCode").should("eq", 200);
      cy.wait("@listado").its("response.statusCode").should("be.oneOf", OK);
      tarjetaDelProyecto().should("be.visible");
      cy.contains("No pudimos cargar los proyectos").should("not.exist");
    });

    it("si no hay proyectos muestra el estado vacío", () => {
      cy.intercept(LISTADO, { statusCode: 200, body: { data: [] } });
      cy.visit("/");

      cy.contains("Todavía no hay proyectos").should("be.visible");
    });
  });
});
