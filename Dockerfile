# Build
FROM node:24.13.1-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production
FROM nginx:alpine AS prod
RUN printf 'server {\n  listen 80;\n  absolute_redirect off;\n  root /usr/share/nginx/html;\n  index index.html;\n  error_page 404 /404.html;\n  location / { try_files $uri $uri/ =404; }\n}\n' > /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
