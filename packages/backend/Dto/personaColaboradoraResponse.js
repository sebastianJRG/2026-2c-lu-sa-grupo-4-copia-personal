export function aPersonaColaboradoraPublica(persona) {
    return {
        id: persona.id,
        nombreFantasia: persona.nombreFantasia ?? null,
        nombre: persona.nombre ?? null,
        apellido: persona.apellido ?? null,
        pronombres: persona.pronombres ?? null,
        presentacion: persona.presentacion ?? "",
        aceptaMensajeriaInterna: persona.aceptaMensajeriaInterna ?? false,
        cuentas: (persona.cuentas ?? []).map((cuenta) => ({
            nombreUsuario: cuenta.nombreUsuario,
            tipoCuenta: cuenta.tipoCuenta,
        })),
        habilidades: (persona.habilidades ?? []).map((habilidad) => ({
            id: habilidad.id,
            titulo: habilidad.titulo,
            codigo: habilidad.codigo,
        })),
    };
}

export function aPersonaColaboradoraPropia(persona) {
    return {
        ...aPersonaColaboradoraPublica(persona),
        mediosContacto: (persona.mediosContacto ?? []).map((medio) => ({
            tipo: medio.tipo,
            valor: medio.valor,
        })),
    };
}
