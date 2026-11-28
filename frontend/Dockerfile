# ============================================================
# Stage 1: Build React Vite PWA Application
# ============================================================
FROM node:20-alpine AS build-stage

WORKDIR /app

# Accept API URL build argument if passed
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL

# Copy package manifests and install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code and build production bundle
COPY . .
RUN npm run build

# ============================================================
# Stage 2: Serve Production Assets with Nginx Alpine
# ============================================================
FROM nginx:alpine AS prod-stage

# Remove default nginx html files
RUN rm -rf /usr/share/nginx/html/*

# Copy built static files from build-stage
COPY --from=build-stage /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
