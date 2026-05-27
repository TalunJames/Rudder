# syntax=docker/dockerfile:1

# ---- Build stage: compile the static site with Vite ----
FROM node:22-alpine AS build
WORKDIR /app

# Install dependencies against the lockfile for reproducible builds.
COPY package.json package-lock.json ./
RUN npm ci

# Build (tsc -b && vite build) -> /app/dist
COPY . .
RUN npm run build

# ---- Serve stage: ship the static build behind nginx ----
FROM nginx:1.27-alpine AS serve

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
