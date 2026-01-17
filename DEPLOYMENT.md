# 🐳 Docker Deployment Guide

This guide explains how to deploy the Fastic Tools application using Docker and Docker Compose.

## 📋 Prerequisites

- Docker installed ([Download Docker](https://www.docker.com/get-started))
- Docker Compose installed (included with Docker Desktop)
- Git (optional, for cloning the repository)

## 🚀 Quick Start

### 1. Environment Configuration

First, copy the example environment file and configure your settings:

```bash
cp .env.example .env
```

Edit the `.env` file with your actual credentials:

```env
# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Email Settings
FROM_EMAIL=your-email@gmail.com
TO_EMAIL=support@fastictools.com

# Database Configuration (for Docker)
DB_HOST=mysql
DB_USER=fasticuser
DB_PASSWORD=your-secure-password
DB_NAME=fastic_tools

# OpenRouter API
OPENROUTER_API_KEY=your-api-key
```

### 2. Build and Run with Docker Compose

The easiest way to deploy is using Docker Compose, which will set up both the application and MySQL database:

```bash
docker-compose up -d
```

This command will:
- Build the Next.js application Docker image
- Pull the MySQL 8.0 image
- Create and start both containers
- Set up networking between them
- Initialize the database

### 3. Access the Application

Once the containers are running, access the application at:

```
http://localhost:3000
```

## 🔧 Docker Commands

### View Running Containers

```bash
docker-compose ps
```

### View Logs

```bash
# All services
docker-compose logs -f

# Application only
docker-compose logs -f app

# Database only
docker-compose logs -f mysql
```

### Stop the Application

```bash
docker-compose down
```

### Stop and Remove Volumes (Database Data)

```bash
docker-compose down -v
```

### Rebuild After Code Changes

```bash
docker-compose up -d --build
```

## 🏗️ Manual Docker Build (Without Compose)

If you prefer to build and run the Docker container manually:

### Build the Image

```bash
docker build -t fastic-tools:latest .
```

### Run the Container

```bash
docker run -d \
  --name fastic-tools \
  -p 3000:3000 \
  --env-file .env \
  fastic-tools:latest
```

## 🗄️ Database Initialization

The MySQL container will automatically create the database on first run. To manually initialize or reset the database:

1. Access the MySQL container:

```bash
docker-compose exec mysql mysql -u root -p
```

2. Run the initialization script:

```bash
docker-compose exec app node scripts/init-db.js
```

## 🔍 Troubleshooting

### Container Won't Start

Check the logs for errors:

```bash
docker-compose logs app
```

### Database Connection Issues

1. Ensure the MySQL container is healthy:

```bash
docker-compose ps
```

2. Check database credentials in `.env`

3. Verify the `DB_HOST` is set to `mysql` (the service name)

### Port Already in Use

If port 3000 is already in use, modify the port mapping in `docker-compose.yml`:

```yaml
ports:
  - "8080:3000"  # Change 8080 to any available port
```

### Permission Issues

On Linux, you may need to run Docker commands with `sudo` or add your user to the docker group:

```bash
sudo usermod -aG docker $USER
```

## 🌐 Production Deployment

### Using a Reverse Proxy (Nginx)

For production, it's recommended to use a reverse proxy like Nginx:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### SSL/TLS with Let's Encrypt

Use Certbot to add HTTPS:

```bash
sudo certbot --nginx -d yourdomain.com
```

### Environment Variables for Production

Update your `.env` file with production values:

```env
NODE_ENV=production
DB_PASSWORD=strong-random-password
SMTP_HOST=your-production-smtp-host
```

## 📊 Monitoring

### Check Container Health

```bash
docker-compose ps
```

### Monitor Resource Usage

```bash
docker stats
```

### Database Backup

```bash
docker-compose exec mysql mysqldump -u root -p fastic_tools > backup.sql
```

### Database Restore

```bash
docker-compose exec -T mysql mysql -u root -p fastic_tools < backup.sql
```

## 🔄 Updates and Maintenance

### Update Application Code

1. Pull latest changes:

```bash
git pull origin main
```

2. Rebuild and restart:

```bash
docker-compose up -d --build
```

### Update Docker Images

```bash
docker-compose pull
docker-compose up -d
```

## 🛡️ Security Best Practices

1. **Never commit `.env` files** - Use `.env.example` as a template
2. **Use strong passwords** for database and SMTP
3. **Keep Docker images updated** regularly
4. **Use HTTPS** in production
5. **Limit container resources** if needed:

```yaml
services:
  app:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 1G
```

## 📝 Notes

- The application uses Next.js standalone mode for optimized Docker builds
- MySQL data is persisted in a Docker volume named `mysql_data`
- The application runs as a non-root user for security
- Health checks ensure the database is ready before the app starts

## 🆘 Support

For issues or questions:
- Check the logs: `docker-compose logs -f`
- Review the [README.md](README.md) for application details
- Open an issue on GitHub
