import { z } from "zod";

//helper para validar strings obligatorios
export const campoTextoRequerido = (nombreCampo) => z.string({
    error: (iss) => {
        if (iss.code === "invalid_type") {
            return iss.input === undefined ? `${nombreCampo} es requerido` : `El campo ${nombreCampo} debe ser ${iss.expected}`
        }
        return undefined;
    }
})
.trim().nonempty({ error: `${nombreCampo} es requerido` });

//helper para validar enums obligatorios
export const enumRequerido = (Enum, nombreCampo) => z.enum(Enum, {error: (iss) => {
    if (iss.code === "invalid_value") {
        return iss.input === undefined ? `${nombreCampo} es requerido` : `${nombreCampo} debe ser uno de: ${Object.values(Enum).join(', ')}`
    }
    return undefined
}})

//helper para validar arrays obligatorios
export const validarArray = (Objeto, nombreCampo) => z.array(Objeto, { error: (iss) => {
    if (iss.code === "invalid_type") {
        return iss.input === undefined ? `${nombreCampo} es campo obligatorio` : `${nombreCampo} debe ser un array`
    }
    return undefined
}});

//helper para validar booleanos obligatorios
export const campoBooleanoRequerido = (nombreCampo) => z.boolean({
    errorMap: (issue, ctx) => {
        if (issue.code === "invalid_type") {
            return { 
                message: issue.input === undefined 
                    ? `${nombreCampo} es requerido` 
                    : `${nombreCampo} debe ser un valor booleano (true/false)` 
            };
        }
        return { message: ctx.defaultError };
    }
});
