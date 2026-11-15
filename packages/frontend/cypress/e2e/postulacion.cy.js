const POSTULAR = { method: "POST", url: /\/postulacion$/ };

describe("Detalle de proyecto y postulación", () => {
  let creado;
  let habilidad;

  before(() => {
    cy.primeraHabilidad().then((h) => {
      habilidad = h;
      const hasta = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      cy.crearProyectoAbierto({ habilidad, hasta }).then((r) => (creado = r));
    });
  });

  const entrarComoPersonaNueva = () =>
    cy.crearPersonaColaboradora({ habilidades: [habilidad] }).then((persona) => {
      cy.login(persona.nombreUsuario, persona.contrasenia);
    });

  it("desde el listado entra al detalle y se postula", () => {
    entrarComoPersonaNueva();
    cy.visit(`/?q=${encodeURIComponent(creado.proyecto.titulo)}`);
    cy.contains("a", creado.proyecto.titulo).click();

    cy.location("search").should("eq", `?id=${creado.proyecto.id}`);
    cy.contains(creado.perfil.nombre).should("be.visible");

    cy.intercept(POSTULAR, (req) => {
      req.on("response", (res) => res.setDelay(1000));
    }).as("postular");

    cy.contains("button", "Postularme").should("be.enabled").click();
    cy.get('[role="dialog"]').within(() => {
      cy.contains(`Vas a postularte al perfil ${creado.perfil.nombre}`);
      cy.contains("button", "Enviar postulación").click();
      cy.contains("button", "Enviando...").should("be.disabled");
      cy.contains("button", "Cancelar").should("be.disabled");
    });

    cy.wait("@postular").its("response.statusCode").should("eq", 201);
    cy.get('[role="dialog"]').should("not.exist");
    cy.contains("Tu postulación se envió correctamente.").should("be.visible");
    cy.contains("button", "Postularme").should("be.disabled");
  });

  it("si la postulación falla, muestra el error del backend en el modal", () => {
    entrarComoPersonaNueva();
    cy.intercept(POSTULAR, { statusCode: 400, body: { message: "El perfil no tiene cupos disponibles" } }).as("postular");

    cy.visit(`/proyecto?id=${creado.proyecto.id}`);
    cy.contains("button", "Postularme").click();
    cy.contains("button", "Enviar postulación").click();

    cy.wait("@postular");
    cy.get('[role="dialog"]').within(() => {
      cy.get('[role="alert"]').should("contain", "El perfil no tiene cupos disponibles");
      cy.contains("button", "Enviar postulación").should("be.enabled");
    });
  });

  it("si el proyecto no carga, el detalle ofrece reintentar", () => {
    entrarComoPersonaNueva();
    cy.intercept({ method: "GET", url: new RegExp(`/proyecto/${creado.proyecto.id}$`), times: 1 }, { statusCode: 500, body: {} });

    cy.visit(`/proyecto?id=${creado.proyecto.id}`);
    cy.contains("No pudimos cargar el proyecto").should("be.visible");
    cy.contains("button", "Reintentar").click();
    cy.contains(creado.perfil.nombre).should("be.visible");
  });
});
