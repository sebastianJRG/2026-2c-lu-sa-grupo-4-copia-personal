import { jest } from "@jest/globals"
import { autorizarPropietario } from "../../middlewares/autorizarPropietario.js"
import { ForbiddenError } from "../../errors/AppError.js"
import { ROLES } from "../../Models/rol.js"

const PROPIO = "665f1c2e8b3a4d0012345678"
const AJENO = "665f1c2e8b3a4d0087654321"

function armarReq({ perfilId = PROPIO, params = {}, query = {}, sinUsuario = false } = {}) {
    return {
        usuario: sinUsuario ? undefined : { id: "u1", rol: ROLES.COLECTIVO, perfilId },
        params,
        query,
    }
}

describe("middleware autorizarPropietario", () => {
    let next

    beforeEach(() => {
        next = jest.fn()
    })

    function esperarProhibido() {
        expect(next).toHaveBeenCalledTimes(1)
        const error = next.mock.calls[0][0]
        expect(error).toBeInstanceOf(ForbiddenError)
        expect(error.statusCode).toBe(403)
    }

    const porParam = autorizarPropietario((req) => req.params.id)

    test("deja pasar cuando el id pedido es el perfil del usuario", () => {
        porParam(armarReq({ params: { id: PROPIO } }), {}, next)

        expect(next).toHaveBeenCalledWith()
    })

    test("responde 403 cuando el id pedido es de otro perfil", () => {
        porParam(armarReq({ params: { id: AJENO } }), {}, next)

        esperarProhibido()
    })

    test("responde 403 cuando no se indica el id", () => {
        autorizarPropietario((req) => req.query.colectivoId)(armarReq(), {}, next)

        esperarProhibido()
    })

    test("responde 403 cuando el usuario todavía no tiene perfil asociado", () => {
        porParam(armarReq({ perfilId: null, params: { id: PROPIO } }), {}, next)

        esperarProhibido()
    })

    test("responde 403 si no hay usuario autenticado en la request", () => {
        porParam(armarReq({ sinUsuario: true, params: { id: PROPIO } }), {}, next)

        esperarProhibido()
    })

    test("acepta el perfilId como documento poblado", () => {
        porParam(armarReq({ perfilId: { _id: PROPIO, nombre: "Colectivo" }, params: { id: PROPIO } }), {}, next)

        expect(next).toHaveBeenCalledWith()
    })
})
