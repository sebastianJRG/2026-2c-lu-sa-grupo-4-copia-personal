import { jest } from "@jest/globals"
import { autorizarRoles } from "../../middlewares/autorizarRoles.js"
import { ForbiddenError } from "../../errors/AppError.js"
import { ROLES } from "../../Models/rol.js"

function armarReq(rol) {
    return rol ? { usuario: { id: "u1", rol, perfilId: "p1" } } : {}
}

describe("middleware autorizarRoles", () => {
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
    }

    test("deja pasar cuando el rol del usuario esta permitido", () => {
        autorizarRoles(ROLES.COLECTIVO)(armarReq(ROLES.COLECTIVO), res, next)

        expect(next).toHaveBeenCalledTimes(1)
        expect(next).toHaveBeenCalledWith()
    })

    test("deja pasar cuando el rol esta entre varios permitidos", () => {
        autorizarRoles(ROLES.COLECTIVO, ROLES.PERSONA_COLABORADORA)(
            armarReq(ROLES.PERSONA_COLABORADORA),
            res,
            next,
        )

        expect(next).toHaveBeenCalledWith()
    })

    test("responde 403 cuando una persona colaboradora intenta una accion de colectivo", () => {
        autorizarRoles(ROLES.COLECTIVO)(armarReq(ROLES.PERSONA_COLABORADORA), res, next)

        esperarProhibido()
    })

    test("responde 403 cuando un colectivo intenta una accion de persona colaboradora", () => {
        autorizarRoles(ROLES.PERSONA_COLABORADORA)(armarReq(ROLES.COLECTIVO), res, next)

        esperarProhibido()
    })

    test("responde 403 si no hay usuario autenticado en la request", () => {
        autorizarRoles(ROLES.COLECTIVO)(armarReq(null), res, next)

        esperarProhibido()
    })
})
