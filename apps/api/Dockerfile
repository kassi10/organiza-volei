# Contexto de build: a raiz do repositório.
#   docker build -f apps/api/Dockerfile -t voleka-api .

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/contratos/package.json packages/contratos/
COPY apps/api/package.json apps/api/
# --ignore-scripts: o postinstall compila os contratos, que ainda não foram copiados.
RUN npm ci --ignore-scripts -w @voleka/contratos -w @voleka/api --include-workspace-root
COPY packages/contratos packages/contratos
COPY apps/api apps/api
RUN npm run build -w @voleka/contratos && npm run build -w @voleka/api

FROM node:24-alpine
ENV TZ=UTC NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/contratos/package.json packages/contratos/
COPY apps/api/package.json apps/api/
RUN npm ci --omit=dev --ignore-scripts -w @voleka/contratos -w @voleka/api && npm cache clean --force
COPY --from=build /app/packages/contratos/dist packages/contratos/dist
COPY --from=build /app/apps/api/dist apps/api/dist
COPY apps/api/migracoes apps/api/migracoes
USER node
# exec: a API recebe o sinal de desligar e fecha as conexões com o banco.
CMD ["sh", "-c", "node apps/api/dist/adaptadores/saida/postgres/migrar-e-sair.js && exec node apps/api/dist/main.js"]
