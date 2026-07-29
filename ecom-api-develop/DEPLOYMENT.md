# Production Deployment Guide

This guide covers deploying the SIEU Booking API to production using Docker.

## Quick Start

### 1. Build and Run with Docker Compose

```bash
# Clone the repository
git clone <your-repo-url>
cd sieu-booking-api

# Create environment file
cp env.production.example .env.production
# Edit .env.production with your actual values

# Build and start the application
docker-compose up -d
```

### 2. Build Docker Image Only

```bash
# Build the production image
docker build -t sieu-booking-api:latest .

# Run the container
docker run -d \
  --name sieu-booking-api \
  -p 3000:3000 \
  --env-file .env.production \
  sieu-booking-api:latest
```

## Environment Configuration

### Required Environment Variables

Before deploying, you must configure these environment variables:

1. **Database**: Either `DATABASE_URL` or individual DB config
2. **JWT_SECRET**: A secure secret key for JWT tokens
3. **Digital Ocean Spaces**: For file uploads

### Creating Environment Files

```bash
# Copy the template
cp env.production.example .env.production

# Edit with your values
nano .env.production
```

## Database Setup

### Option 1: Using Docker Compose (Development/Testing)

The included `docker-compose.yml` includes a PostgreSQL database. This is suitable for development or small deployments.

### Option 2: External Database (Recommended for Production)

For production, use a managed database service:

- **Neon.tech**: Modern serverless PostgreSQL
- **AWS RDS**: Amazon's managed database service
- **Google Cloud SQL**: Google's managed database service
- **Digital Ocean Managed Databases**: Simple managed PostgreSQL

Update your environment file with the connection string:
```bash
DATABASE_URL=postgresql://username:password@host:port/database
```

## Cloud Deployment

### Deploy to Digital Ocean App Platform

1. Connect your GitHub repository
2. Set environment variables in the app settings
3. Use the following build settings:
   - Build Command: `npm run build`
   - Run Command: `npm run start:prod`
   - Port: `3000`

### Deploy to AWS ECS/Fargate

1. Push image to ECR:
```bash
# Tag and push to ECR
docker tag sieu-booking-api:latest your-account.dkr.ecr.region.amazonaws.com/sieu-booking-api:latest
docker push your-account.dkr.ecr.region.amazonaws.com/sieu-booking-api:latest
```

2. Create ECS task definition using the pushed image
3. Configure environment variables in the task definition

### Deploy to Heroku

1. Install Heroku CLI and login
2. Create a new Heroku app
3. Set environment variables:
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret
# Add other environment variables
```
4. Deploy:
```bash
heroku container:push web
heroku container:release web
```

## Health Monitoring

The application includes built-in health checks:

- **Docker Health Check**: Automatic container health monitoring
- **HTTP Health Endpoint**: Available at `GET /` (returns app status)

### Monitoring Endpoints

- `GET /`: Basic health check
- `GET /api/docs`: Swagger API documentation

## Performance Considerations

### Production Optimizations

1. **Database Connection Pooling**: Configure appropriate connection limits
2. **Memory Limits**: Set Docker memory limits based on your infrastructure
3. **CPU Limits**: Configure CPU limits to prevent resource exhaustion
4. **Logging**: Configure log rotation and monitoring

### Scaling

For high-traffic applications:

1. **Horizontal Scaling**: Run multiple container instances behind a load balancer
2. **Database Scaling**: Use read replicas for read-heavy workloads
3. **CDN**: Use Digital Ocean Spaces CDN for static file delivery
4. **Caching**: Implement Redis for session storage and caching

## Security Checklist

- [ ] Strong JWT secret (minimum 32 characters)
- [ ] Database credentials are secure and rotated regularly
- [ ] SSL/TLS enabled for all connections
- [ ] Digital Ocean Spaces access keys are restricted
- [ ] Environment variables are properly secured
- [ ] Regular security updates applied

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check DATABASE_URL format
   - Verify database is accessible from the container
   - Check SSL requirements

2. **File Upload Errors**
   - Verify Digital Ocean Spaces credentials
   - Check bucket permissions and CORS settings
   - Ensure CDN URL is correct

3. **Memory Issues**
   - Increase Docker container memory limits
   - Monitor application memory usage
   - Check for memory leaks in logs

### Logs

View application logs:
```bash
# Docker Compose
docker-compose logs -f app

# Docker container
docker logs -f sieu-booking-api
```

## Backup Strategy

### Database Backups

Set up automated database backups:

```bash
# Manual backup
pg_dump DATABASE_URL > backup.sql

# Restore
psql DATABASE_URL < backup.sql
```

### File Storage Backups

Digital Ocean Spaces provides versioning and backup options. Enable these in your Spaces settings.

## Updates and Maintenance

### Updating the Application

1. Pull latest code
2. Rebuild Docker image
3. Update containers with zero downtime:

```bash
# Using Docker Compose
docker-compose pull
docker-compose up -d

# Manual update
docker build -t sieu-booking-api:latest .
docker stop sieu-booking-api
docker rm sieu-booking-api
docker run -d --name sieu-booking-api sieu-booking-api:latest
```

### Database Migrations

The application uses TypeORM with `synchronize: true` in development. For production:

1. Set `synchronize: false` in production
2. Use TypeORM migrations for schema changes
3. Run migrations during deployment

## Support

For deployment issues:
1. Check the application logs
2. Verify environment configuration
3. Test database connectivity
4. Check Digital Ocean Spaces configuration