describe("Login", () => {
  let usuario;

  before(() => {
    cy.crearUsuario().then((u) => {
      usuario = u;
    });
  });

  beforeEach(() => {
    cy.visit("/login");
  });

  it("con credenciales válidas entra y redirige al inicio", () => {
    cy.intercept("POST", "**/usuario/login").as("login");

    cy.get("#login-email").type(usuario.nombreUsuario);
    cy.get("#login-password").type(usuario.contrasenia);
    cy.contains("button", "Ingresar").click();

    cy.wait("@login").its("response.statusCode").should("eq", 200);
    cy.location("pathname").should("eq", "/");
  });

  it("con contraseña incorrecta muestra el error y no sale del login", () => {
    cy.get("#login-email").type(usuario.nombreUsuario);
    cy.get("#login-password").type("OtraClave123!");
    cy.contains("button", "Ingresar").click();

    cy.contains("No pudimos iniciar sesión").should("be.visible");
    cy.contains("no coinciden").should("be.visible");
    cy.location("pathname").should("eq", "/login");
  });

  it("con campos vacíos valida en el front sin llamar al backend", () => {
    cy.intercept("POST", "**/usuario/login", cy.spy().as("loginRequest"));

    cy.contains("button", "Ingresar").click();

    cy.contains("Ingresá tu nombre de usuario").should("be.visible");
    cy.contains("Ingresá tu contraseña").should("be.visible");
    cy.get("@loginRequest").should("not.have.been.called");
  });

  it("si ya hay sesión iniciada, /login redirige al inicio", () => {
    cy.login(usuario.nombreUsuario, usuario.contrasenia);
    cy.visit("/login");
    cy.location("pathname").should("eq", "/");
  });
});
