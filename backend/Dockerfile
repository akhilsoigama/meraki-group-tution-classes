# ============================================================
# Stage 1: Build Fastify TypeScript Application
# ============================================================
FROM node:20-alpine AS build-stage

WORKDIR /app

# Copy dependency specifications
COPY package*.json ./
COPY tsconfig.json ./

# Install all dependencies (including TypeScript compiler)
RUN npm ci

# Copy source code and compile TypeScript to JavaScript (/dist)
COPY src ./src
RUN npm run build

# ============================================================
# Stage 2: Minimal Production Runtime
# ============================================================
FROM node:20-alpine AS prod-stage

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

# Copy package manifests and install production-only dependencies
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled JavaScript output from build stage
COPY --from=build-stage /app/dist ./dist

# Create persistent directory for file uploads
RUN mkdir -p /app/uploads && chown -R node:node /app

# Run as non-root user for container security
USER node

EXPOSE 4000

# Health check to ensure Fastify server is responding
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4000/health || exit 1

CMD ["node", "dist/server.js"]
