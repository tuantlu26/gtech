# Deployment Guide

This guide covers how to deploy the Sieu Booking App using Docker.

## 🚀 Quick Start

### Using Docker Compose (Recommended)

```bash
# Build and start the application
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down
```

The application will be available at `http://localhost:3000`

### Using Docker directly

```bash
# Build the image
docker build -t sieu-booking-app .

# Run the container
docker run -d \
  --name sieu-booking-app \
  -p 3000:80 \
  --restart unless-stopped \
  sieu-booking-app

# View logs
docker logs -f sieu-booking-app

# Stop and remove
docker stop sieu-booking-app
docker rm sieu-booking-app
```

## 📋 Production Deployment

### Environment Variables

Create a `.env.production` file with your production environment variables:

```env
NODE_ENV=production
VITE_API_URL=https://your-api-domain.com
VITE_APP_NAME=Sieu Booking App
```

### Building for Production

```bash
# Build production image
docker build -t sieu-booking-app:production .

# Or with build args
docker build \
  --build-arg NODE_ENV=production \
  -t sieu-booking-app:production .
```

### Docker Registry

```bash
# Tag for registry
docker tag sieu-booking-app:production your-registry/sieu-booking-app:latest

# Push to registry
docker push your-registry/sieu-booking-app:latest
```

## 🔧 Configuration

### Nginx Configuration

The `nginx.conf` file includes:
- Gzip compression for better performance
- Security headers
- Static asset caching (1 year for assets)
- SPA routing support (fallback to index.html)
- Health check endpoint at `/health`

### Performance Optimizations

- Multi-stage Docker build reduces final image size
- Alpine Linux base images for minimal footprint
- Static asset caching with proper headers
- Gzip compression enabled
- Non-root user for security

## 🏥 Health Checks

The application includes health checks:
- Endpoint: `GET /health`
- Docker health check configured
- Returns "healthy" status

## 🔒 Security Features

- Runs as non-root user
- Security headers configured:
  - X-Frame-Options
  - X-XSS-Protection
  - X-Content-Type-Options
  - Referrer-Policy
  - Content-Security-Policy

## 📊 Monitoring

### Logs

```bash
# Docker Compose logs
docker-compose logs -f sieu-booking-app

# Docker logs
docker logs -f sieu-booking-app
```

### Health Check

```bash
# Check health
curl http://localhost:3000/health
```

## 🚢 Deployment Platforms

### Cloud Platforms

**AWS ECS/Fargate:**
```bash
# Push to ECR
docker tag sieu-booking-app:latest your-account.dkr.ecr.region.amazonaws.com/sieu-booking-app:latest
docker push your-account.dkr.ecr.region.amazonaws.com/sieu-booking-app:latest
```

**Google Cloud Run:**
```bash
# Build and deploy
gcloud run deploy sieu-booking-app \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

**Azure Container Instances:**
```bash
# Deploy to ACI
az container create \
  --resource-group myResourceGroup \
  --name sieu-booking-app \
  --image your-registry/sieu-booking-app:latest \
  --ports 80 \
  --cpu 1 \
  --memory 1
```

### Kubernetes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: sieu-booking-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: sieu-booking-app
  template:
    metadata:
      labels:
        app: sieu-booking-app
    spec:
      containers:
      - name: sieu-booking-app
        image: your-registry/sieu-booking-app:latest
        ports:
        - containerPort: 80
        livenessProbe:
          httpGet:
            path: /health
            port: 80
          initialDelaySeconds: 30
          periodSeconds: 30
---
apiVersion: v1
kind: Service
metadata:
  name: sieu-booking-app-service
spec:
  selector:
    app: sieu-booking-app
  ports:
  - port: 80
    targetPort: 80
  type: LoadBalancer
```

## 🐛 Troubleshooting

### Common Issues

**Build fails:**
- Check if all dependencies are available
- Verify Node.js version compatibility
- Clear Docker cache: `docker system prune -f`

**App not accessible:**
- Check port mapping: `docker port sieu-booking-app`
- Verify container is running: `docker ps`
- Check logs: `docker logs sieu-booking-app`

**Performance issues:**
- Monitor container resources: `docker stats`
- Check nginx logs for errors
- Verify gzip compression is working

### Debug Mode

```bash
# Run with shell access
docker run -it --rm sieu-booking-app sh

# Override entrypoint for debugging
docker run -it --rm --entrypoint sh sieu-booking-app
```

## 📝 Notes

- The application serves on port 80 inside the container
- Static assets are cached for 1 year for optimal performance
- The build process uses multi-stage builds to minimize image size
- All routes fallback to `index.html` for SPA routing support