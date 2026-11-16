import swaggerDOC from 'swagger-jsdoc';
import { serve, setup } from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'TP Desarrollo de Software - Docu',
      version: '1.0.0',
      description: 'Documentación del trabajo practico de Desarrollo de Softeare UTN',
    },
    servers: [
      {
        // En produccion se sirve detras de nginx en /api, en local es el puerto directo
        url: process.env.SWAGGER_SERVER_URL || `http://localhost:${process.env.SERVER_PORT || 3000}`,
      },
    ],
    tags: [
      { name: 'Sistema', description: 'Estado del servicio' },
      { name: 'Habilidades', description: 'Gestión de habilidades' },
      { name: 'Colectivos', description: 'Gestión de colectivos' },
      { name: 'Proyectos', description: 'Gestión de proyectos' },
      { name: 'Personas Colaboradoras', description: 'Gestión de personas colaboradoras' },
      { name: 'Colaboraciones', description: 'Inscripción de personas colaboradoras a proyectos' },
      { name: 'Perfiles', description: 'Gestión de perfiles de proyectos' },
      { name: 'Notificaciones', description: 'Mensajería interna entre colectivos y personas colaboradoras' },
      { name: 'Hitos', description: 'Gestión de hitos de proyectos' },
      { name: 'Postulaciones', description: 'Postulaciones de personas colaboradoras a perfiles' },
      { name: 'Usuarios', description: 'Registro, login y gestión de sesión' },
    ],
    security: [{ bearerAuth: [] }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Pegá el accessToken que devuelve POST /usuario/login (sin el prefijo "Bearer ")',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'titulo es requerido' },
          },
        },

        HabilidadResumen: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            titulo: { type: 'string', example: 'JavaScript' },
            codigo: { type: 'string', example: 'JS' },
          },
        },
        Habilidad: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            titulo: { type: 'string', example: 'JavaScript' },
            codigo: { type: 'string', example: 'JS' },
            descripcion: { type: 'string', example: 'Conocimientos de JavaScript' },
          },
        },
        CrearHabilidadRequest: {
          type: 'object',
          required: ['titulo', 'codigo'],
          properties: {
            titulo: { type: 'string', example: 'JavaScript' },
            codigo: { type: 'string', example: 'JS' },
            descripcion: { type: 'string', example: 'Conocimientos de JavaScript' },
          },
        },

        ColectivoResumen: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            nombre: { type: 'string', example: 'ONG Ejemplo' },
          },
        },
        Colectivo: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            nombre: { type: 'string', example: 'ONG Ejemplo' },
            descripcion: { type: 'string', example: 'Colectivo dedicado a...' },
            tipoColectivo: { type: 'string', example: 'ONG' },
            pais: { type: 'string', nullable: true, example: 'ARGENTINA' },
            provincia: { type: 'string', nullable: true, example: 'BUENOS AIRES' },
            ciudad: { type: 'string', nullable: true, example: 'La Plata' },
          },
        },
        CrearColectivoRequest: {
          type: 'object',
          description: 'La ubicación es opcional y jerárquica: para indicar una provincia hay que indicar el país, y para indicar una ciudad hay que indicar la provincia.',
          required: ['nombre', 'tipoColectivo'],
          properties: {
            nombre: { type: 'string', example: 'ONG Ejemplo' },
            descripcion: { type: 'string', example: 'Colectivo dedicado a...' },
            tipoColectivo: { type: 'string', example: 'ONG' },
            pais: { type: 'string', example: 'ARGENTINA' },
            provincia: { type: 'string', example: 'BUENOS AIRES' },
            ciudad: { type: 'string', example: 'La Plata' },
          },
        },
        ActualizarColectivoRequest: {
          type: 'object',
          description: 'Todos los campos son opcionales, pero hay que enviar al menos uno. En la ubicación, null borra el campo. La jerarquía país → provincia → ciudad se valida sobre cómo queda el colectivo.',
          properties: {
            nombre: { type: 'string', example: 'ONG Ejemplo' },
            descripcion: { type: 'string', example: 'Colectivo dedicado a...' },
            tipoColectivo: { type: 'string', example: 'COOPERATIVA' },
            pais: { type: 'string', nullable: true, example: 'ARGENTINA' },
            provincia: { type: 'string', nullable: true, example: null },
            ciudad: { type: 'string', nullable: true, example: null },
          },
        },

        Proyecto: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            titulo: { type: 'string', example: 'Sitio web institucional' },
            descripcion: { type: 'string', example: 'Desarrollo del sitio web del colectivo' },
            unidadCompromiso: {
              type: 'string',
              enum: ['HORAS_TOTALES', 'HORAS_SEMANALES', 'HORAS_MENSUALES'],
              example: 'HORAS_SEMANALES',
            },
            cantidadHoras: { type: 'number', example: 10 },
            modalidadesColaboracion: {
              type: 'array',
              items: {
                type: 'string',
                enum: ['GRATUITA', 'CON_INCENTIVO_ECONOMICO', 'CON_POSIBILIDAD_CONTRATACION'],
              },
              example: ['GRATUITA'],
            },
            estado: { type: 'string', enum: ['PUBLICADO', 'CERRADO'], example: 'PUBLICADO' },
            fechaAlta: { type: 'string', format: 'date-time' },
            fechaCierre: { type: 'string', format: 'date-time', nullable: true },
            colectivo: { $ref: '#/components/schemas/ColectivoResumen' },
            habilidadesRequeridas: {
              type: 'array',
              items: { $ref: '#/components/schemas/HabilidadResumen' },
            },
          },
        },
        CrearProyectoRequest: {
          type: 'object',
          required: ['titulo', 'unidadCompromiso', 'cantidadHoras', 'modalidadesColaboracion'],
          properties: {
            titulo: { type: 'string', example: 'Sitio web institucional' },
            descripcion: { type: 'string', example: 'Desarrollo del sitio web del colectivo' },
            unidadCompromiso: {
              type: 'string',
              enum: ['HORAS_TOTALES', 'HORAS_SEMANALES', 'HORAS_MENSUALES'],
              example: 'HORAS_SEMANALES',
            },
            cantidadHoras: { type: 'number', example: 10 },
            modalidadesColaboracion: {
              type: 'array',
              items: {
                type: 'string',
                enum: ['GRATUITA', 'CON_INCENTIVO_ECONOMICO', 'CON_POSIBILIDAD_CONTRATACION'],
              },
              example: ['GRATUITA'],
            },
            fechaAlta: {
              type: 'string',
              format: 'date-time',
              description: 'Si no se especifica, se usa la fecha actual',
            },
            fechaCierre: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'Debe ser posterior a fechaAlta',
            },
            colectivoId: { type: 'string', example: '665f1c2e8b3a4d0012345678', deprecated: true, description: 'Se ignora: el colectivo se toma del token' },
            habilidadesRequeridasIds: {
              type: 'array',
              items: { type: 'string' },
              example: ['665f1c2e8b3a4d0012345678', '665f1c2e8b3a4d0012345679'],
            },
          },
        },

        Cuenta: {
          type: 'object',
          properties: {
            nombreUsuario: { type: 'string', example: 'santiRagnar' },
            tipoCuenta: { type: 'string', enum: ['GITHUB', 'GITLAB'], example: 'GITHUB' },
          },
        },
        PostulacionDetalle: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            estado: { type: 'string', enum: ['PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'BAJA'], example: 'PENDIENTE' },
            esAnonima: { type: 'boolean', example: false },
            fechaPostulacion: { type: 'string', format: 'date-time' },
            fechaRevision: { type: 'string', format: 'date-time', nullable: true },
            fechaBaja: { type: 'string', format: 'date-time', nullable: true },
            origenBaja: { type: 'string', enum: ['COLECTIVO', 'PERSONA_COLABORADORA'], nullable: true },
            personaColaboradoraId: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            perfilId: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            persona: {
              type: 'object',
              nullable: true,
              description: 'Datos públicos de la persona (sin medios de contacto)',
              properties: {
                id: { type: 'string' },
                nombreFantasia: { type: 'string', nullable: true, example: 'santi.dev' },
                nombre: { type: 'string', example: 'Santiago' },
                apellido: { type: 'string', example: 'Barrios' },
                pronombres: { type: 'string', example: 'HE/HIM' },
                presentacion: { type: 'string' },
                aceptaMensajeriaInterna: { type: 'boolean' },
                habilidades: { type: 'array', items: { $ref: '#/components/schemas/HabilidadResumen' } },
              },
            },
            perfil: {
              type: 'object',
              nullable: true,
              properties: {
                id: { type: 'string' },
                nombre: { type: 'string', example: 'Frontend' },
                limiteColaboraciones: { type: 'integer', nullable: true, example: 2 },
              },
            },
            proyecto: {
              type: 'object',
              nullable: true,
              properties: { id: { type: 'string' }, titulo: { type: 'string', example: 'Web del comedor' } },
            },
          },
        },
        ActualizarEstadoPostulacionRequest: {
          type: 'object',
          required: ['estado'],
          properties: {
            estado: { type: 'string', enum: ['ACEPTADA', 'RECHAZADA'], example: 'ACEPTADA' },
          },
        },
        MedioContacto: {
          type: 'object',
          properties: {
            tipo: { type: 'string', enum: ['EMAIL', 'WHATSAPP', 'SMS'], example: 'EMAIL' },
            valor: { type: 'string', example: 'santiago@email.com' },
          },
        },
        PersonaColaboradora: {
          type: 'object',
          description: 'Datos públicos de la persona. No incluye los medios de contacto.',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            nombreFantasia: { type: 'string', nullable: true, example: 'santi.dev' },
            nombre: { type: 'string', nullable: true, example: 'Santiago' },
            apellido: { type: 'string', nullable: true, example: 'Barrios' },
            pronombres: {
              type: 'string',
              enum: ['HE/HIM', 'SHE/HER', 'OTHERS'],
              example: 'HE/HIM',
            },
            presentacion: {
              type: 'string',
              example: 'Desarrollador de software',
            },
            cuentas: {
              type: 'array',
              items: { $ref: '#/components/schemas/Cuenta' },
            },
            habilidades: {
              type: 'array',
              items: { $ref: '#/components/schemas/HabilidadResumen' },
            },
            aceptaMensajeriaInterna: {
              type: 'boolean',
              example: true,
            },
          },
        },

        PersonaColaboradoraPropia: {
          description: 'Datos de la persona vistos por ella misma: incluye los medios de contacto.',
          allOf: [
            { $ref: '#/components/schemas/PersonaColaboradora' },
            {
              type: 'object',
              properties: {
                mediosContacto: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/MedioContacto' },
                },
              },
            },
          ],
        },
        ActualizarPersonaColaboradoraRequest: {
          type: 'object',
          description: 'Todos los campos son opcionales, pero hay que enviar al menos uno. En los nombres, null borra el campo. Las listas reemplazan a las anteriores. Al final la persona tiene que tener nombre de fantasía, o nombre y apellido.',
          properties: {
            nombreFantasia: { type: 'string', nullable: true, example: null },
            nombre: { type: 'string', nullable: true, example: 'Santiago' },
            apellido: { type: 'string', nullable: true, example: 'Barrios' },
            pronombres: { type: 'string', enum: ['HE/HIM', 'SHE/HER', 'OTHERS'], example: 'HE/HIM' },
            presentacion: { type: 'string', example: 'Desarrollador de software' },
            cuentas: { type: 'array', items: { $ref: '#/components/schemas/Cuenta' } },
            habilidadesIds: { type: 'array', items: { type: 'string' }, example: ['665f1c2e8b3a4d0012345678'] },
            mediosContacto: { type: 'array', items: { $ref: '#/components/schemas/MedioContacto' } },
            aceptaMensajeriaInterna: { type: 'boolean', example: true },
          },
        },
        CrearPersonaColaboradoraRequest: {
          type: 'object',
          description: 'Hay que indicar un nombre de fantasía, o nombre y apellido.',
          properties: {
            nombreFantasia: {
              type: 'string',
              nullable: true,
              example: 'santi.dev',
            },
            nombre: {
              type: 'string',
              example: 'Santiago',
            },
            apellido: {
              type: 'string',
              example: 'Barrios',
            },
            pronombres: {
              type: 'string',
              enum: ['HE/HIM', 'SHE/HER', 'OTHERS'],
              description: 'Por defecto OTHERS',
              example: 'HE/HIM',
            },
            presentacion: {
              type: 'string',
              example: 'Desarrollador de software',
            },
            cuentas: {
              type: 'array',
              items: {
                type: 'object',
                required: ['nombreUsuario', 'tipoCuenta'],
                properties: {
                  nombreUsuario: {
                    type: 'string',
                    example: 'santiRagnar',
                  },
                  tipoCuenta: {
                    type: 'string',
                    enum: ['GITHUB', 'GITLAB'],
                    example: 'GITHUB',
                  },
                },
              },
            },
            habilidadesIds: {
              type: 'array',
              items: { type: 'string' },
              example: ['665f1c2e8b3a4d0012345678', '665f1c2e8b3a4d0012345679'],
            },
            mediosContacto: {
              type: 'array',
              items: {
                type: 'object',
                required: ['tipo', 'valor'],
                properties: {
                  tipo: {
                    type: 'string',
                    enum: ['EMAIL', 'WHATSAPP', 'SMS'],
                    example: 'EMAIL',
                  },
                  valor: {
                    type: 'string',
                    example: 'santiago@email.com',
                  },
                },
              },
              example: [
                {
                  tipo: 'EMAIL',
                  valor: 'santiago@email.com',
                },
                {
                  tipo: 'WHATSAPP',
                  valor: '+5491112345678',
                },
              ],
            },
            aceptaMensajeriaInterna: {
              type: 'boolean',
              description: 'Por defecto false',
              example: true,
            },
          },
        },

        Colaboracion: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            fechaInscripcion: { type: 'string', format: 'date-time' },
            personaColaboradoraId: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            proyectoId: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
          },
        },
        CrearColaboracionRequest: {
          type: 'object',
          required: ['personaColaboradoraId', 'proyectoId'],
          properties: {
            personaColaboradoraId: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            proyectoId: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
          },
        },

        Perfil: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            nombre: { type: 'string', example: 'Desarrollador Frontend' },
            descripcion: { type: 'string', example: 'Perfil enfocado en desarrollo web' },
            unidadCompromiso: {
              type: 'string',
              enum: ['HORAS_TOTALES', 'HORAS_SEMANALES', 'HORAS_MENSUALES'],
              example: 'HORAS_SEMANALES',
            },
            cantidadHoras: { type: 'number', example: 10 },
            modalidadesColaboracion: {
              type: 'array',
              items: {
                type: 'string',
                enum: ['GRATUITA', 'CON_INCENTIVO_ECONOMICO', 'CON_POSIBILIDAD_CONTRATACION'],
              },
              example: ['GRATUITA'],
            },
            habilidadesRequeridas: {
              type: 'array',
              items: { $ref: '#/components/schemas/HabilidadResumen' },
            },
            habilidadesOpcionales: {
              type: 'array',
              items: { $ref: '#/components/schemas/HabilidadResumen' },
            },
          },
        },
        ColaboradorCompatible: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            nombreFantasia: { type: 'string', nullable: true, example: 'santi.dev' },
            nombre: { type: 'string', example: 'Santiago' },
            apellido: { type: 'string', example: 'Barrios' },
            pronombres: { type: 'string', enum: ['HE/HIM', 'SHE/HER', 'OTHERS'], example: 'HE/HIM' },
            presentacion: { type: 'string', example: 'Desarrollador de software' },
            aceptaMensajeriaInterna: { type: 'boolean', example: true },
            habilidades: {
              type: 'array',
              items: { $ref: '#/components/schemas/HabilidadResumen' },
            },
          },
        },
        PerfilResumen: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            nombre: { type: 'string', example: 'Desarrollador Frontend' },
          },
        },
        PerfilCompatible: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            nombre: { type: 'string', example: 'Desarrollador Frontend' },
            descripcion: { type: 'string', example: 'Perfil enfocado en desarrollo web' },
            unidadCompromiso: {
              type: 'string',
              enum: ['HORAS_TOTALES', 'HORAS_SEMANALES', 'HORAS_MENSUALES'],
              example: 'HORAS_SEMANALES',
            },
            cantidadHoras: { type: 'number', example: 10 },
            modalidadesColaboracion: {
              type: 'array',
              items: {
                type: 'string',
                enum: ['GRATUITA', 'CON_INCENTIVO_ECONOMICO', 'CON_POSIBILIDAD_CONTRATACION'],
              },
              example: ['GRATUITA'],
            },
            habilidadesRequeridas: { type: 'array', items: { $ref: '#/components/schemas/HabilidadResumen' } },
            habilidadesOpcionales: { type: 'array', items: { $ref: '#/components/schemas/HabilidadResumen' } },
          },
        },
        ProyectoCompatible: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            titulo: { type: 'string', example: 'Sitio web institucional' },
            descripcion: { type: 'string', example: 'Desarrollo del sitio web del colectivo' },
            estado: { type: 'string', enum: ['PUBLICADO', 'CERRADO'], example: 'PUBLICADO' },
            busquedaAbierta: { type: 'boolean', example: true },
            busquedaAbiertaHasta: { type: 'string', format: 'date-time', nullable: true },
            colectivo: {
              type: 'object',
              properties: {
                id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
                nombre: { type: 'string', example: 'ONG Ejemplo' },
                ciudad: { type: 'string', nullable: true, example: 'Parque Patricios' },
                provincia: { type: 'string', nullable: true, example: 'CIUDAD AUTÓNOMA DE BUENOS AIRES' },
                pais: { type: 'string', nullable: true, example: 'ARGENTINA' },
              },
            },
            perfilesCompatibles: {
              type: 'array',
              items: { $ref: '#/components/schemas/PerfilCompatible' },
            },
          },
        },

        Notificacion: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
            fecha: { type: 'string', format: 'date-time' },
            contenido: { type: 'string', example: 'Hola! Vimos tu perfil y nos interesa que sumes al proyecto.' },
            colectivo: { $ref: '#/components/schemas/ColectivoResumen' },
            personaColaboradora: {
              type: 'object',
              properties: {
                id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
                nombreFantasia: { type: 'string', nullable: true, example: 'santi.dev' },
                nombre: { type: 'string', example: 'Santiago' },
                apellido: { type: 'string', example: 'Barrios' },
              },
            },
            perfil: {
              type: 'object',
              nullable: true,
              properties: {
                id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
                nombre: { type: 'string', example: 'Frontend' },
                proyecto: {
                  type: 'object',
                  nullable: true,
                  properties: {
                    id: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
                    titulo: { type: 'string', example: 'Web del comedor' },
                  },
                },
              },
            },
            mediosExternosUtilizados: {
              type: 'array',
              description: 'Medios de contacto externos por los que se replicó la notificación',
              items: {
                type: 'object',
                properties: {
                  tipo: { type: 'string', enum: ['EMAIL', 'WHATSAPP', 'SMS'], example: 'EMAIL' },
                  valor: { type: 'string', example: 'santi@mail.com' },
                },
              },
            },
          },
        },
        CrearNotificacionRequest: {
          type: 'object',
          required: ['personaColaboradoraId', 'colectivoId', 'contenido'],
          properties: {
            personaColaboradoraId: { type: 'string', example: '665f1c2e8b3a4d0012345678', description: 'Persona colaboradora destinataria' },
            colectivoId: { type: 'string', example: '665f1c2e8b3a4d0012345678', description: 'Colectivo que envía la notificación' },
            perfilId: { type: 'string', example: '665f1c2e8b3a4d0012345678', description: 'Perfil por el cual se contacta (opcional)' },
            contenido: { type: 'string', example: 'Hola! Vimos tu perfil y nos interesa que sumes al proyecto.' },
          },
        },

        CrearPerfilRequest: {
          type: 'object',
          required: [
            'nombre',
            'unidadCompromiso',
            'cantidadHoras',
            'modalidadesColaboracion',
            'habilidadesRequeridas',
          ],
          properties: {
            nombre: { type: 'string', example: 'Desarrollador Frontend' },
            descripcion: { type: 'string', example: 'Perfil enfocado en desarrollo web' },
            unidadCompromiso: {
              type: 'string',
              enum: ['HORAS_TOTALES', 'HORAS_SEMANALES', 'HORAS_MENSUALES'],
              example: 'HORAS_SEMANALES',
            },
            cantidadHoras: { type: 'number', example: 10 },
            modalidadesColaboracion: {
              type: 'array',
              items: {
                type: 'string',
                enum: ['GRATUITA', 'CON_INCENTIVO_ECONOMICO', 'CON_POSIBILIDAD_CONTRATACION'],
              },
              example: ['GRATUITA'],
            },
            habilidadesRequeridas: {
              type: 'array',
              items: { type: 'string' },
              example: ['665f1c2e8b3a4d0012345678', '665f1c2e8b3a4d0012345679'],
            },
            habilidadesOpcionales: {
              type: 'array',
              items: { type: 'string' },
              example: ['665f1c2e8b3a4d0012345678', '665f1c2e8b3a4d0012345679'],
            },
          },
        },
        ActualizarPerfilRequest: {
          type: 'object',
          description: 'Debe enviarse al menos un campo para actualizar.',
          additionalProperties: false,
          properties: {
            nombre: { type: 'string', example: 'Desarrollador Full Stack Senior' },
            descripcion: {
              type: 'string',
              example: 'Perfil enfocado en backend Node.js y React',
            },
            unidadCompromiso: {
              type: 'string',
              enum: ['HORAS_TOTALES', 'HORAS_SEMANALES', 'HORAS_MENSUALES'],
              example: 'HORAS_SEMANALES',
            },
            cantidadHoras: { type: 'number', minimum: 1, example: 20 },
            modalidadesColaboracion: {
              type: 'array',
              items: {
                type: 'string',
                enum: ['GRATUITA', 'CON_INCENTIVO_ECONOMICO', 'CON_POSIBILIDAD_CONTRATACION'],
              },
              example: ['GRATUITA'],
            },
            habilidadesRequeridas: {
              type: 'array',
              items: { type: 'integer' },
              description: 'Lista de IDs numéricos de habilidades requeridas',
              example: [1, 5, 12],
            },
            habilidadesOpcionales: {
              type: 'array',
              items: { type: 'integer' },
              description: 'Lista de IDs numéricos de habilidades opcionales',
              example: [8, 15],
            },
          },
        },

        Hito: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: '665f1c2e8b3a4d0012345678',
            },
            fecha: {
              type: 'string',
              format: 'date',
              example: '2026-10-14',
            },
            porcentajeConcrecion: {
              type: 'number',
              minimum: 0,
              maximum: 100,
              example: 40,
            },
            descripcion: {
              type: 'string',
              example: 'Se completó la primera versión del backend',
            },
            proyecto: {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                  example: '665f1c2e8b3a4d0012345678',
                },
                titulo: {
                  type: 'string',
                  example: 'Sitio web institucional',
                },
              },
            },
          },
        },
        CrearHitoRequest: {
          type: 'object',
          required: [
            'fecha',
            'porcentajeConcrecion',
            'descripcion',
            'proyectoId',
          ],
          properties: {
            fecha: {
              type: 'string',
              format: 'date',
              example: '2026-10-14',
            },
            porcentajeConcrecion: {
              type: 'number',
              minimum: 0,
              maximum: 100,
              example: 40,
            },
            descripcion: {
              type: 'string',
              example: 'Se completó la primera versión del backend',
            },
            proyectoId: {
              type: 'string',
              example: '665f1c2e8b3a4d0012345678',
            },
          },
        },
        ActualizarHitoRequest: {
          type: 'object',
          properties: {
            fecha: {
              type: 'string',
              format: 'date',
              example: '2026-10-20',
            },
            porcentajeConcrecion: {
              type: 'number',
              minimum: 0,
              maximum: 100,
              example: 60,
            },
            descripcion: {
              type: 'string',
              example: 'Backend completado y desplegado',
            },
          },
        },
      },
    },
  },
  apis: ['./routes/*.js', './index.js'],
};

const swaggerSpec = swaggerDOC(options);

function swaggerDocs(app) {
  app.use('/api-docs', serve, setup(swaggerSpec));
}

export default swaggerDocs;
