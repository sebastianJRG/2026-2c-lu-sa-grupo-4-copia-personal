import { BadRequestError } from "../errors/AppError.js";
import { Pronombres } from "../Models/pronombres.js";
import { TipoCuenta } from "../Models/tipoCuenta.js";

export class CrearPersonaColaboradoraRequest {
    constructor({ nombreFantasia, nombre, apellido, pronombres, presentacion, cuentas, habilidadesIds }) {
        if (!nombre?.trim()) throw new BadRequestError('nombre es requerido');
        if (!apellido?.trim()) throw new BadRequestError('apellido es requerido');
        if (pronombres && !Object.values(Pronombres).includes(pronombres)) {
            throw new BadRequestError(`pronombres debe ser uno de: ${Object.values(Pronombres).join(', ')}`);
        }

        const cuentasRecibidas = cuentas ?? [];
        if (!Array.isArray(cuentasRecibidas)) throw new BadRequestError('cuentas debe ser una lista');
        cuentasRecibidas.forEach((cuenta) => {
            if (!cuenta?.nombreUsuario?.trim()) throw new BadRequestError('cada cuenta necesita un nombreUsuario');
            if (!Object.values(TipoCuenta).includes(cuenta.tipoCuenta)) {
                throw new BadRequestError(`tipoCuenta debe ser uno de: ${Object.values(TipoCuenta).join(', ')}`);
            }
        });

        const idsHabilidades = habilidadesIds ?? [];
        if (!Array.isArray(idsHabilidades) || idsHabilidades.some((id) => typeof id !== 'number')) {
            throw new BadRequestError('habilidadesIds debe ser una lista de numeros');
        }

        this.nombreFantasia = nombreFantasia?.trim() ?? null;
        this.nombre = nombre.trim();
        this.apellido = apellido.trim();
        this.pronombres = pronombres ?? Pronombres.OTHERS;
        this.presentacion = presentacion ?? '';
        this.cuentas = cuentasRecibidas;
        this.habilidadesIds = idsHabilidades;
    }
}
