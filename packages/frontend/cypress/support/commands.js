const CONTRASENIA_DEFAULT = "Cypress123!";

const api = (ruta) => `${Cypress.expose("apiUrl")}${ruta}`;
const conToken = (token) => ({ Authorization: `Bearer ${token}` });
const datos = (body) => body?.data ?? body;
const nombreUnico = (prefijo) => `${prefijo}_${Date.now()}_${Cypress._.random(1000, 9999)}`;

Cypress.Commands.add("crearUsuario", (rol = "PERSONA_COLABORADORA") => {
  const nombreUsuario = nombreUnico("cy");
  const contrasenia = CONTRASENIA_DEFAULT;

  return cy
    .request("POST", api("/usuario"), { nombreUsuario, contrasenia, rol })
    .then(({ body }) => ({ ...body, nombreUsuario, contrasenia }));
});

Cypress.Commands.add("tokenDe", ({ nombreUsuario, contrasenia }) =>
  cy.request("POST", api("/usuario/login"), { nombreUsuario, contrasenia }).its("body.accessToken"),
);

function crearYVincularPerfil(usuario, ruta, perfil) {
  return cy.tokenDe(usuario).then((token) =>
    cy
      .request({ method: "POST", url: api(ruta), headers: conToken(token), body: perfil })
      .then(({ body }) => {
        const creado = datos(body);
        return cy
          .request({ method: "PATCH", url: api("/usuario/perfil"), headers: conToken(token), body: { perfilId: creado.id } })
          .then(() => creado);
      }),
  );
}

Cypress.Commands.add("primeraHabilidad", () => cy.request(api("/habilidad")).then(({ body }) => datos(body)[0]));

Cypress.Commands.add("crearProyectoAbierto", ({ habilidad, modalidad = "GRATUITA", hasta }) => {
  const resultado = {};
  return cy
    .crearUsuario("COLECTIVO")
    .then((usuario) =>
      cy.request(api("/tipo-colectivo")).then(({ body }) =>
        crearYVincularPerfil(usuario, "/colectivo", {
          nombre: nombreUnico("Colectivo Cypress"),
          descripcion: "Colectivo creado por los tests de Cypress",
          tipoColectivo: datos(body)[0].nombre, // el backend lo busca por nombre
        }).then((colectivo) => {
          resultado.colectivo = colectivo;
          // Token nuevo: ahora el usuario ya tiene el perfil de colectivo vinculado.
          return cy.tokenDe(usuario);
        }),
      ),
    )
    .then((token) =>
      cy
        .request({
          method: "POST",
          url: api("/perfil"),
          headers: conToken(token),
          body: {
            nombre: "Desarrollo frontend",
            descripcion: "Perfil creado por Cypress",
            unidadCompromiso: "HORAS_SEMANALES",
            cantidadHoras: 4,
            modalidadesColaboracion: [modalidad],
            habilidadesRequeridas: [habilidad.id],
          },
        })
        .then(({ body }) => {
          resultado.perfil = datos(body);
          return cy.request({
            method: "POST",
            url: api("/proyecto"),
            headers: conToken(token),
            body: {
              titulo: nombreUnico("Proyecto Cypress"),
              descripcion: "Proyecto creado por los tests de Cypress",
              colectivoId: resultado.colectivo.id,
              perfiles: [resultado.perfil.id],
              busquedaAbierta: true,
              busquedaAbiertaHasta: hasta,
            },
          });
        }),
    )
    .then(({ body }) => {
      resultado.proyecto = datos(body);
      return resultado;
    });
});

Cypress.Commands.add("crearPersonaColaboradora", ({ habilidades = [] } = {}) =>
  cy.crearUsuario("PERSONA_COLABORADORA").then((usuario) =>
    crearYVincularPerfil(usuario, "/persona-colaboradora", {
      nombre: "Ada",
      apellido: "Cypress",
      habilidadesIds: habilidades.map((h) => h.id),
    }).then((persona) => ({ ...usuario, persona })),
  ),
);

Cypress.Commands.add("login", (nombreUsuario, contrasenia) => {
  cy.session(nombreUsuario, () => {
    cy.visit("/login");
    cy.get("#login-email").type(nombreUsuario);
    cy.get("#login-password").type(contrasenia, { log: false });
    cy.contains("button", "Ingresar").click();
    cy.location("pathname").should("eq", "/");
  });
});
