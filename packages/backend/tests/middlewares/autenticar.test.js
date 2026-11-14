import { jest } from "@jest/globals"
import jwt from "jsonwebtoken"
import { autenticar } from "../../middlewares/autenticar.js"
import { UnauthorizedError } from "../../errors/AppError.js"

const SECRETO = "secreto-de-test"

// Se firma con jwt.sign directo y no con generarAccessToken porque utils/jwt.js
// captura el secreto en una constante de modulo, que al importar el test todavia
// no esta definida. El middleware, en cambio, lee el entorno en cada request.
function firmar(payload, opciones = {}) {
    return jwt.sign(payload, SECRETO, { expiresIn: "15m", ...opciones })
}

function armarReq(encabezado) {
    return {
        get: jest.fn((nombre) => (nombre.toLowerCase() === "authorization" ? encabezado : undefined)),
    }
}

describe("middleware autenticar", () => {
    let res
    let next
    let secretoOriginal

    beforeEach(() => {
        secretoOriginal = process.env.JWT_ACCESS_SECRET
        process.env.JWT_ACCESS_SECRET = SECRETO
        res = {}
        next = jest.fn()
    })

    afterEach(() => {
        process.env.JWT_ACCESS_SECRET = secretoOriginal
    })

    function esperarNoAutorizado() {
        expect(next).toHaveBeenCalledTimes(1)

        const error = next.mock.calls[0][0]

        expect(error).toBeInstanceOf(UnauthorizedError)
        expect(error.statusCode).toBe(401)

        return error
    }

    test("deja pasar y publica la identidad cuando el token es valido", () => {
        const req = armarReq(`Bearer ${firmar({ id: "u1", rol: "COLECTIVO", perfilId: "p1" })}`)

        autenticar(req, res, next)

        expect(next).toHaveBeenCalledWith()
        expect(req.usuario).toEqual({ id: "u1", rol: "COLECTIVO", perfilId: "p1" })
    })

    test("no expone los claims internos del token en req.usuario", () => {
        const req = armarReq(`Bearer ${firmar({ id: "u1", rol: "COLECTIVO", perfilId: "p1" })}`)

        autenticar(req, res, next)

        expect(Object.keys(req.usuario).sort()).toEqual(["id", "perfilId", "rol"])
    })

    test("rechaza cuando falta el encabezado Authorization", () => {
        autenticar(armarReq(undefined), res, next)

        esperarNoAutorizado()
    })

    test.each(["Basic abc123", "Token abc123", "abc123"])(
        "rechaza el esquema no soportado: %s",
        (encabezado) => {
            autenticar(armarReq(encabezado), res, next)

            esperarNoAutorizado()
        },
    )

    test.each(["Bearer", "Bearer ", "Bearer    "])(
        "rechaza el encabezado sin token: %s",
        (encabezado) => {
            autenticar(armarReq(encabezado), res, next)

            esperarNoAutorizado()
        },
    )

    test("acepta el esquema escrito en minusculas", () => {
        const req = armarReq(`bearer ${firmar({ id: "u1", rol: "COLECTIVO" })}`)

        autenticar(req, res, next)

        expect(next).toHaveBeenCalledWith()
    })

    test("rechaza un token firmado con otro secreto", () => {
        const ajeno = jwt.sign({ id: "u1", rol: "COLECTIVO" }, "otro-secreto")

        autenticar(armarReq(`Bearer ${ajeno}`), res, next)

        expect(esperarNoAutorizado().message).toMatch(/invalido/i)
    })

    test("rechaza un token expirado con un mensaje especifico", () => {
        const expirado = firmar({ id: "u1", rol: "COLECTIVO" }, { expiresIn: "-1s" })

        autenticar(armarReq(`Bearer ${expirado}`), res, next)

        expect(esperarNoAutorizado().message).toMatch(/expiro/i)
    })

    test("rechaza un token valido cuyo payload no trae identidad", () => {
        autenticar(armarReq(`Bearer ${firmar({ foo: "bar" })}`), res, next)

        esperarNoAutorizado()
    })

    test("deja perfilId en null si el token no lo trae", () => {
        const req = armarReq(`Bearer ${firmar({ id: "u1", rol: "COLECTIVO" })}`)

        autenticar(req, res, next)

        expect(req.usuario.perfilId).toBeNull()
    })

    test("no autentica si el secreto no esta configurado", () => {
        const token = firmar({ id: "u1", rol: "COLECTIVO" })
        delete process.env.JWT_ACCESS_SECRET

        autenticar(armarReq(`Bearer ${token}`), res, next)

        const error = next.mock.calls[0][0]

        expect(error).toBeInstanceOf(Error)
        // Es un 500: falla de configuracion del servidor, no del cliente.
        expect(error).not.toBeInstanceOf(UnauthorizedError)
    })

    test("nunca escribe en la respuesta: todo sale por next(error)", () => {
        autenticar(armarReq(undefined), res, next)

        expect(res).toEqual({})
    })
})
