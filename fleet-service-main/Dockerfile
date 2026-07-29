FROM node:20-alpine

# Install curl for health checks and FFmpeg for video streaming
RUN apk add --no-cache curl ffmpeg

WORKDIR /app

# Create public directory for HLS files
RUN mkdir -p public/hls

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including dev for build)
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Remove devDependencies after build
RUN npm prune --production

# Expose port
EXPOSE 3001

# Start the application
CMD ["npm", "run", "start:prod"]
