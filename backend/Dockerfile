# ============================================================
# Stage 1: Install Backend-Only Production Dependencies
# ============================================================
FROM node:20-alpine AS build-stage

WORKDIR /app

# Build tools only in build-stage (not in final image)
RUN apk add --no-cache python3 make g++ && npm install -g pnpm@9

# Copy workspace manifests for lockfile validation
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json
COPY packages/shared/package.json ./packages/shared/package.json

# Install ONLY backend + @meraki/shared production dependencies
RUN pnpm install --filter coaching-backend... --prod --frozen-lockfile

# ============================================================
# Stage 2: Minimal Production Runtime
# ============================================================
FROM node:20-alpine AS prod-stage

WORKDIR /app

# Lightweight TypeScript runner for Node ESM + @meraki/shared
RUN npm install -g tsx

# Copy filtered production node_modules (symlinks preserved, no extra chown layer)
COPY --from=build-stage --chown=node:node /app/node_modules ./node_modules
COPY --from=build-stage --chown=node:node /app/backend/node_modules ./backend/node_modules

# Copy only shared package and backend source
COPY --chown=node:node packages/shared ./packages/shared
COPY --chown=node:node backend ./backend

# Ensure persistent upload directories exist for non-root user
RUN mkdir -p /app/uploads /app/backend/uploads && chown -R node:node /app/uploads /app/backend/uploads

ENV NODE_ENV=production
ENV PORT=4000

WORKDIR /app/backend

USER node

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4000/health || exit 1

CMD ["tsx", "src/server.ts"]
