# Stage 1: Build the React (Vite) application
FROM node:20-alpine AS builder

# Set the working directory inside the container
WORKDIR /app

# Copy package manifests first to leverage Docker layer caching
COPY package.json yarn.lock ./

# Install dependencies cleanly using the lockfile
RUN yarn install --frozen-lockfile

# Copy the rest of the application source code
COPY . .

# Vite embeds VITE_* environment variables at build time
ARG VITE_REACT_APP_BASE_URL
ENV VITE_REACT_APP_BASE_URL=$VITE_REACT_APP_BASE_URL

# Build the production bundle into /app/dist
RUN yarn build

# Stage 2: Serve the built static files with Nginx
FROM nginx:1.27-alpine

# Replace default Nginx site config with SPA-aware config
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build artifacts from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose HTTP port
EXPOSE 80

# Optional healthcheck using built-in busybox wget
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

# Run Nginx in the foreground
CMD ["nginx", "-g", "daemon off;"]
