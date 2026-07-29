# Multi-stage build for production optimization
# Stage 1: Build stage
FROM node:22.14.0-alpine AS builder

# Set working directory
WORKDIR /app

# Install dependencies for native modules (sharp, bcrypt, etc.)
RUN apk add --no-cache python3 make g++ vips-dev libc6-compat

# Copy package files for dependency installation
COPY package*.json ./

# Install all dependencies (including devDependencies for build)
RUN npm ci --only=production=false

# Install sharp explicitly to ensure proper native bindings
RUN npm install sharp

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Remove devDependencies to reduce image size
RUN npm prune --production

# Stage 2: Production stage
FROM node:22.14.0-alpine AS production

# Install runtime dependencies for native modules (sharp support)
RUN apk add --no-cache vips libc6-compat

# Create app directory and non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

WORKDIR /app

# Copy built application from builder stage
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./

# Switch to non-root user
USER nestjs

# Expose the application port
EXPOSE 3000

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
CMD ["npm", "run", "start:prod"]