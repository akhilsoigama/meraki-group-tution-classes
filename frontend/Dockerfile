# ============================================================
# Stage 1: Build React Vite PWA Application (pnpm Monorepo)
# ============================================================
FROM node:20-alpine AS build-stage

WORKDIR /app

RUN npm install -g pnpm@9

# Accept API base URL build argument if passed (empty string = same-origin /trpc via Nginx)
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Copy workspace manifests for dependency layer caching
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json
COPY packages/shared/package.json ./packages/shared/package.json

# Install workspace dependencies
RUN pnpm install --frozen-lockfile

# Copy shared package and frontend source
COPY packages/shared ./packages/shared
COPY frontend ./frontend

# Build production bundle
RUN pnpm --filter coaching-frontend build

# ============================================================
# Stage 2: Serve Production Assets with Nginx Alpine
# ============================================================
FROM nginx:alpine AS prod-stage

# Remove default nginx html files
RUN rm -rf /usr/share/nginx/html/*

# Copy built static files from build-stage
COPY --from=build-stage /app/frontend/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
