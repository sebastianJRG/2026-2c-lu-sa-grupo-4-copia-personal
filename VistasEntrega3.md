# Entrega 3 - Pantallas y endpoints

Referencias: ✅ existe · ⚠️ existe pero hay que ajustarlo · ❌ falta crearlo

## Pantallas

### 1. Home `/` (pública)
- `GET /proyecto` ✅ (hoy trae todos, sin filtros ni paginación ⚠️)
- **UX:** skeleton de tarjetas mientras carga y botones a "Buscar proyectos" y "Registrarse".

### 2. Login `/login` (pública)
- `POST /auth/login` ❌
- `GET /auth/me` ❌, para recuperar la sesión al recargar la página
- **UX:** el error de credenciales se muestra inline; después de loguearse, redirige según el rol.

### 3. Registro / edición de colectivo `/colectivo/registro` · `/colectivo/editar`
- `GET /tipo-colectivo` ✅ · `GET /pais` ✅ · `GET /provincia` ✅
- `POST /colectivo` ✅, que tiene que crear también las credenciales ⚠️
- `GET /colectivo/:id` ✅ · `PATCH /colectivo/:id` ❌
- **UX:** la ubicación es opcional. La ciudad solo se habilita si se eligió una provincia.

### 4. Registro / edición de colaboradora `/colaboradora/registro` · `/colaboradora/editar`
- `GET /habilidad` ✅
- `POST /persona-colaboradora` ✅, con credenciales ⚠️
- `GET /persona-colaboradora/:id` ❌ · `PATCH /persona-colaboradora/:id` ❌
- **UX:** conviene un stepper: datos → cuentas GitHub/GitLab → habilidades → medios de contacto → pronombres y presentación. Se puede ser anónima, así que solo el nombre de fantasía es obligatorio.

### 5. Mis proyectos `/mis-proyectos` (colectivo)
- `GET /proyecto?colectivoId=` ⚠️ (falta el filtro)
- `PATCH /proyecto/:id/cierre` ✅
- `DELETE /proyecto/:id` ❌
- **UX:** cada tarjeta muestra estado y cantidad de postulaciones pendientes. Cerrar pide confirmación.

### 6. Crear / editar proyecto `/proyecto/nuevo` · `/proyecto/editar?id=`
- Datos generales: `POST /proyecto` ✅ · `PATCH /proyecto/:id` ❌ (hoy solo existe el de cierre) · `GET /proyecto/:id` ❌
- Tab de perfiles: `GET /habilidad` ✅ · `GET/POST /perfil` ✅ · `GET/PATCH/DELETE /perfil/:id` ✅
- Tab de hitos: `GET/POST /hito` ✅ (falta filtrar por proyecto ⚠️) · `PATCH/DELETE /hito/:id` ✅
- **UX:** los tabs de perfiles e hitos se habilitan recién cuando el proyecto ya está creado. La fecha "hasta" se muestra solo si la búsqueda está abierta. El límite de colaboraciones es opcional.

### 7. Detalle del proyecto `/proyecto?id=` (pública)
- `GET /proyecto/:id` ❌. Tiene que devolver perfiles con sus postulaciones ACEPTADAS, y en las anónimas ocultar a la persona.
- `POST /postulacion` ✅ (modal de postulación, solo para colaboradoras logueadas)
- **UX:** cada perfil muestra si está abierto, cupo ocupado/límite y quién ocupa el rol. El botón "Postularme" se deshabilita con un tooltip que explica el motivo: búsqueda cerrada, cupo lleno o no logueado.

### 8. Avance del proyecto `/proyecto/avance?id=` (pública)
- `GET /proyecto/:id` ❌ · `GET /hito?proyectoId=` ⚠️
- **UX:** barra con el % más reciente, timeline de hitos y links al repo y al sistema en producción.

### 9. Buscar proyectos `/buscar-proyectos` (colaboradora)
- `GET /persona-colaboradora/:id/proyectos-compatibles` ✅
- `GET /habilidad` ✅, para filtrar
- **UX:** estado vacío que explique "agregá habilidades a tu perfil".

### 10. Buscar colaboradoras `/buscar-colaboradoras?perfilId=` (colectivo)
- `GET /perfil/:id/colaboradores-compatibles` ✅
- `POST /notificaciones` ✅ (modal de contacto)
- **UX:** el botón "Contactar" solo se muestra si la persona acepta mensajería interna. Al enviar, un toast confirma.

### 11. Perfil de colaboradora `/colaboradora?id=`
- `GET /persona-colaboradora/:id` ❌ (datos públicos)
- `GET /persona-colaboradora/:id/contacto` ❌. Devuelve **403** si quien consulta no es un colectivo con una postulación aceptada de esa persona (requisito 3j).
- **UX:** la sección de contacto muestra el 403 como un mensaje claro, no como error genérico.

### 12. Mis postulaciones `/mis-postulaciones` (colaboradora)
- `GET /postulacion?personaColaboradoraId=` ⚠️ (revisar si filtra)
- Darse de baja: `PATCH /postulacion/:id/estado` ⚠️. Hoy solo acepta ACEPTADA/RECHAZADA; falta BAJA con `origenBaja: PERSONA_COLABORADORA` y `fechaBaja`.
- **UX:** badges por estado. La baja usa un modal de acción permanente.

### 13. Postulaciones recibidas `/postulaciones` (colectivo)
- `GET /colectivo/:id/postulaciones` ✅
- `PATCH /postulacion/:id/estado` ✅ para aceptar/rechazar · ⚠️ para la baja con origen COLECTIVO
- **UX:** filtros por proyecto, perfil y estado. Hay que mostrar el cupo, y "Aceptar" se deshabilita si se llegó al límite. Desasociar usa el modal de acción permanente.

### 14. Mensajes `/mensajes`
- `GET /notificaciones?personaColaboradoraId=` ✅ (recibidos)
- Enviados por el colectivo ❌. Hoy `obtenerRecibidas` solo filtra por persona.
- **UX:** lista con fecha, colectivo y perfil. El estado leído/no leído es opcional (no está en el dominio).

### 15. 404 / no autorizado
- No consume endpoints.

### Modales compartidos
- Postularse (pantalla 7)
- Contactar colaboradora (pantalla 10)
- Confirmar acción permanente: desasociar / darse de baja (pantallas 12 y 13)
- Confirmar cierre o eliminación de proyecto (pantalla 5)

## Lo que hay que agregar en el backend
Ordenado por cuántas pantallas desbloquea:

1. **Auth:** credenciales en colectivo y persona, `POST /auth/login`, `GET /auth/me` y middleware de rutas privadas. Bloquea casi todo.
2. **`GET /proyecto/:id`**, con perfiles, postulaciones aceptadas e hitos. Lo usan las pantallas 6, 7 y 8.
3. **Filtros por query:** `/proyecto?colectivoId`, `/hito?proyectoId`, `/postulacion?personaColaboradoraId`.
4. **PATCH** de `/colectivo/:id`, `/persona-colaboradora/:id` y `/proyecto/:id`. **GET** de `/persona-colaboradora/:id`.
5. **Estado BAJA** en `PATCH /postulacion/:id/estado`, con `origenBaja` y `fechaBaja`.
6. **`GET /persona-colaboradora/:id/contacto`** con el 403.
7. `DELETE /proyecto/:id` y notificaciones enviadas por colectivo.

`/colaboracion` quedó del modelo de la Entrega 2. Con las postulaciones ya no tiene sentido y se puede sacar.

## Para el frontend
- **Un service de Axios por recurso** (`proyectoService`, `perfilService`…) con un interceptor que agregue el token y redirija a `/login` cuando llega un 401.
- **Hooks de fetching** con `loading`, `error` y `data`, así cada pantalla cumple el requisito de loaders y feedback sin repetir código.
- **Rutas:** la consigna no permite rutas dinámicas si se usa NextJs. Con CRA + React Router, pasar ids por query param (`?id=`).
- **Test de frontend obligatorio (1):** el candidato natural es el formulario de postulación o el botón "Aceptar" deshabilitado al llegar al cupo.
- **Test de controller obligatorio (1):** `PATCH /postulacion/:id/estado`, que es el endpoint con más reglas.

## Orden sugerido
1. **Bloqueante:** auth en el backend → layout, router, cliente Axios y sesión → Login.
2. **En paralelo:** registros y ediciones (3, 4) y vistas públicas (1, 7, 8).
3. CRUD de proyecto: 5 → 6.
4. Búsquedas y postulaciones: 9, 10, 11 → 12, 13.
5. Mensajes: 14.

## Contrato de auth que espera el frontend
Mientras no exista en el backend, lo implementan los mocks de `packages/frontend/src/api/mocks/authMock.js` (`REACT_APP_MOCK=true`, ya activado en `.env.development`).

- `POST /auth/login` `{ email, password }` → `{ token, usuario }`. Si las credenciales no coinciden, devuelve 401.
- `GET /auth/me` (con `Authorization: Bearer <token>`) → `usuario`
- `POST /auth/registro/colectivo` → body de `POST /colectivo` + `email`, `password` → `{ token, usuario }`. Si el email ya está registrado, devuelve 409.
- `POST /auth/registro/persona-colaboradora` → body de `POST /persona-colaboradora` + `email`, `password` → `{ token, usuario }`
- `PATCH /colectivo/:id` → body parcial de colectivo (`pais`, `provincia` y `ciudad` aceptan `null` para borrarlos) → colectivo. Si no es el propio colectivo, devuelve 403.
- `PATCH /persona-colaboradora/:id` → body parcial de persona (con `habilidadesIds`) → persona con `mediosContacto`. Si no es la propia persona, devuelve 403.

`usuario` = `{ id, email, rol: "COLECTIVO" | "PERSONA_COLABORADORA", perfil }`, donde `perfil` es el colectivo (con los nombres de tipo, país y provincia) o la persona (con `habilidades` y `mediosContacto`).

Además, el front asume que:
- La ubicación del colectivo es opcional (hoy `pais`, `provincia` y `ciudad` son obligatorios en `CrearColectivoRequest`).
- Una persona puede registrarse solo con nombre de fantasía (hoy `nombre` y `apellido` son obligatorios en `CrearPersonaColaboradoraRequest`).
- Las habilidades vienen precargadas (hoy no hay seed de habilidades).
