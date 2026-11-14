import { jest } from "@jest/globals"
import { autorizarPropioPerfil } from "../../middlewares/autorizarPropioPerfil.js"
import { ForbiddenError } from "../../errors/AppError.js"

function armarReq(perfilId, idDeLaRuta) {
    return {
        usuario: perfilId !== undefined ? { id: "u1", rol: "COLECTIVO", perfilId } : undefined,
        params: { id: idDeLaRuta },
    }
}

describe("middleware autorizarPropioPerfil", () => {
    let res
    let next

    beforeEach(() => {
        res = {}
        next = jest.fn()
    })

    function esperarProhibido() {
        expect(next).toHaveBeenCalledTimes(1)

        const error = next.mock.calls[0][0]

        expect(error).toBeInstanceOf(ForbiddenError)
        expect(error.statusCode).toBe(403)

        return error
    }

    test("deja pasar cuando el :id coincide con el perfilId del token", () => {
        autorizarPropioPerfil(armarReq("p1", "p1"), res, next)

        expect(next).toHaveBeenCalledWith()
    })

    test("responde 403 cuando el :id es el de otro perfil", () => {
        autorizarPropioPerfil(armarReq("p1", "p2"), res, next)

        esperarProhibido()
    })

    test("compara perfilId e :id como strings (ObjectId vs string plano)", () => {
        // Simula que perfilId llega como ObjectId poblado por mongoose en vez de string.
        const perfilIdComoObjectId = { toString: () => "p1" }

        autorizarPropioPerfil(armarReq(perfilIdComoObjectId, "p1"), res, next)

        expect(next).toHaveBeenCalledWith()
    })

    test("responde 403 si no hay usuario autenticado en la request", () => {
        autorizarPropioPerfil(armarReq(undefined, "p1"), res, next)

        esperarProhibido()
    })

    test("responde 403 si el usuario todavia no tiene perfil asignado", () => {
        autorizarPropioPerfil(armarReq(null, "p1"), res, next)

        esperarProhibido()
    })
})
