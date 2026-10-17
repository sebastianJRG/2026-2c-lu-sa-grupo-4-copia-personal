Este repositorio es la base para el Trabajo Práctico de la materia **Desarrollo de Software (DDS)** de la carrera **Ingeniería en Sistemas de Información** de la **UTN FRBA**. Se trata de un **monorepo** que integra una aplicación frontend con Create React App y un backend con Express, facilitando el desarrollo y la gestión de ambos proyectos en un único entorno.

## 📦 Estructura del Proyecto

El monorepo está organizado de la siguiente manera:

```
.
├── packages/
│   ├── backend/        # Servidor Express.js
│   └── frontend/       # Aplicación React (Create React App)
├── package.json        # Configuración del monorepo (root)
├── README.md           # Este archivo
└── .env.example        # Ejemplo de configuración de variables de entorno
```

## ⚙️ Paquetes

Este monorepo utiliza **`npm workspaces`** para gestionar los diferentes paquetes.

### Backend (`packages/backend`)

El backend está construido con Express.js y utiliza las siguientes dependencias:

- **`express`**: El framework web para Node.js, utilizado para construir la API.
- **`cors`**: Middleware para Express que habilita Cross-Origin Resource Sharing (CORS), necesario para permitir que el frontend acceda al backend desde un origen diferente.
- **`dotenv`**: Carga variables de entorno desde un archivo `.env` en `process.env`. Es crucial para configurar el puerto del servidor y los orígenes permitidos.

La idea es dar lo mínimo para levantar el servidor, y que durante el desarrollo del TP se vayan agregando las dependencias necesarias.

### Frontend (`packages/frontend`)

El frontend es una aplicación de React generada con Create React App.

## 🚀 Inicio Rápido

Seguí estos pasos para poner en marcha el proyecto:

### 1\. Instalación de Dependencias

Desde la raíz del monorepo, ejecutá:

```bash
npm install
```

Esto instalará todas las dependencias para la raíz y para los paquetes `frontend` y `backend`.

### 2\. Configuración de Variables de Entorno

Crea un archivo `.env` en el directorio `packages/backend`. Puedes usar el archivo `.env.example` como plantilla.

```
# packages/backend/.env
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
SERVER_PORT=3001
```

- **`ALLOWED_ORIGINS`**: Define los orígenes permitidos para las solicitudes CORS. Asegurate de incluir la URL donde se ejecuta tu frontend (por defecto, `http://localhost:3000` para Create React App). Cuando se haga el despliegue en nube acá se deberá incluir la URL donde se desplegó el frontend.
- **`SERVER_PORT`**: El puerto en el que se ejecutará el servidor backend (ej. `8000`).

### 3\. Ejecución de la Aplicación

Podés iniciar el frontend y el backend por separado o ambos a la vez:

#### Ejecutar el Backend

```bash
npm run start:backend
```

Para el desarrollo con reinicio automático:

```bash
npm run dev:backend
```

#### Ejecutar el Frontend

```bash
npm run start:frontend
```

#### Ejecutar Ambos (Desarrollo)

Para iniciar el backend en modo `dev` y el frontend simultáneamente, usá:

```bash
npm run start:dev
```

## Despliegue en la VM de Azure

El despliegue es automático: al pushear un tag con formato `entrega-N` se dispara
el workflow `.github/workflows/deploy.yml`, que corre el lint y, si pasa, copia el
código a la VM por `rsync` y levanta los contenedores con `docker-compose.prod.yml`.

```bash
git tag entrega-1
git push origin entrega-1
```

Para re-desplegar la misma entrega hay que mover el tag:

```bash
git tag -f entrega-1
git push -f origin entrega-1
```

En producción se exponen el **puerto 80** (nginx) y el **8080** (MongoDB Compass Web,
protegido con usuario y contraseña). El backend y Mongo no publican puertos: el backend
se accede a través del proxy `/api/` del nginx, dentro de la red de Docker.

- `http://<ip-de-la-vm>/` → frontend
- `http://<ip-de-la-vm>/api/hello` → backend
- `http://<ip-de-la-vm>/api/health` → estado del backend
- `http://<ip-de-la-vm>/api/api-docs` → Swagger UI
- `http://<ip-de-la-vm>:8080` → MongoDB Compass Web (credenciales en los secrets
  `COMPASS_USER` y `COMPASS_PASSWORD` del environment `production` de GitHub)

### Healthchecks

Ambos servicios tienen `healthcheck` en el compose. El backend se chequea contra
`/health` y el frontend contra `/`. Para ver el estado:

```bash
docker compose -f docker-compose.prod.yml ps
# NAME                 STATUS
# dds-app-backend-1    Up 2 minutes (healthy)
# dds-app-frontend-1   Up 2 minutes (healthy)
```

El frontend declara `depends_on: backend: condition: service_healthy`, así que si el
backend no llega a estar sano, el `docker compose up` falla y el deploy se corta.

### Secrets y variables de GitHub

En *Settings → Secrets and variables → Actions*:

| Nombre | Tipo | Valor |
| --- | --- | --- |
| `VM_HOST` | secret | IP pública o DNS de la VM |
| `VM_USER` | secret | usuario SSH (ej. `azureuser`) |
| `VM_SSH_KEY` | secret | clave privada completa, incluyendo `-----BEGIN ... KEY-----` |
| `VM_SSH_KNOWN_HOSTS` | secret | salida de `ssh-keyscan -H <ip>` |
| `VM_SSH_PORT` | secret (opcional) | solo si el puerto SSH no es 22 |
| `ALLOWED_ORIGINS` | variable | `http://<ip-o-dns>` |

