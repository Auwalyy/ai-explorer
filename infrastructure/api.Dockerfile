# Build from the repository root: docker build -f infrastructure/api.Dockerfile .
FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/engine/package.json packages/engine/
COPY packages/curriculum/package.json packages/curriculum/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/

FROM deps AS build
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build -w @aen/api

FROM deps AS run
ENV NODE_ENV=production
RUN npm ci --omit=dev --ignore-scripts -w @aen/api && npm cache clean --force
COPY --from=build /app/apps/api/dist apps/api/dist
COPY apps/api/assets apps/api/assets
WORKDIR /app/apps/api
USER node
EXPOSE 4000
CMD ["node", "--enable-source-maps", "dist/server.mjs"]
