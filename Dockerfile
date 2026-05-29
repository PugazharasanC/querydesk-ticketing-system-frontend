# ===============================
# Stage 1 - Build React App
# ===============================
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

COPY .env .env

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build application
RUN npm run build

# ===============================
# Stage 2 - Serve with Nginx
# ===============================
FROM nginx:stable-alpine

# Copy build files
COPY --from=builder /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]