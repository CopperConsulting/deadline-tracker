# Deadline Tracker — React + Vite static frontend
# Multi-stage build: Node builds the app, nginx serves the static output.
# Same file serves Docker and Podman — no secrets, no keys, no backend.
# The app reads bids only from public/bids.json at runtime (live drop-in)
# or falls back to bundled sample data; nothing sensitive is baked in.

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS serve
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
