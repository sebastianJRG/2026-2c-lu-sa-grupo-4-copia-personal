FROM node:24.21.0-alpine

WORKDIR /app

# Copiamos solo los manifests primero (cache de capas)
COPY package.json package-lock.json ./
COPY packages/backend/package.json ./packages/backend/

# Instala con lockfile exacto, solo dependencias de producción,
# resolviendo el workspace "backend"
RUN npm ci --workspace=backend --omit=dev

# Ahora sí el código fuente
COPY packages/backend ./packages/backend

WORKDIR /app/packages/backend

EXPOSE 8000

CMD ["node", "index.js"]