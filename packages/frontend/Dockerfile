# --- Etapa de build ---
FROM node:24.21.0-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/frontend/package.json ./packages/frontend/

RUN npm ci --workspace=frontend

COPY packages/frontend ./packages/frontend

WORKDIR /app/packages/frontend

ENV DISABLE_ESLINT_PLUGIN=true
RUN npm run build

# --- Etapa de servido ---
FROM nginx:alpine

COPY --from=build /app/packages/frontend/build /usr/share/nginx/html
COPY packages/frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80