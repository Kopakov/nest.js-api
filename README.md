# Corporate NestJS API

An advanced, enterprise-grade NestJS API built with TypeScript, featuring comprehensive authentication, authorization, and business logic for corporate environments.

## 🚀 Features

### Core Features
- **Authentication & Authorization**: JWT-based auth with role-based access control
- **User Management**: Complete user lifecycle with profile management
- **Company Management**: Multi-tenant company structure
- **Project Management**: Full project lifecycle with status tracking
- **Task Management**: Task assignment and progress tracking
- **Audit Logging**: Comprehensive activity tracking
- **Notifications**: Real-time notification system
- **File Management**: Secure file upload and management
- **Reporting**: Analytics and reporting capabilities

### Technical Features
- **TypeScript**: Full type safety throughout the application
- **PostgreSQL**: Robust relational database with TypeORM
- **Redis**: Caching and session management
- **Swagger/OpenAPI**: Complete API documentation
- **Docker**: Containerized deployment
- **Health Checks**: Application monitoring and health endpoints
- **Rate Limiting**: API protection against abuse
- **Validation**: Comprehensive input validation
- **Error Handling**: Centralized error management
- **Logging**: Structured logging with Winston
- **Security**: Helmet, CORS, and security best practices

## 🛠 Tech Stack

- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL 15
- **ORM**: TypeORM
- **Cache**: Redis
- **Authentication**: JWT + Passport
- **Documentation**: Swagger/OpenAPI
- **Validation**: class-validator + class-transformer
- **Testing**: Jest
- **Containerization**: Docker + Docker Compose
- **Process Management**: PM2 (production)

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (optional)

## 🚀 Quick Start

### Using Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nest.js-api
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start the application**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - API: http://localhost:3000/api/v1
   - Swagger Docs: http://localhost:3000/api/v1/docs
   - Health Check: http://localhost:3000/api/v1/health

### Manual Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Configure your database and other settings
   ```

3. **Set up the database**
   ```bash
   # Create PostgreSQL database
   createdb corporate_api
   
   # Run migrations
   npm run migration:run
   ```

4. **Start the application**
   ```bash
   # Development
   npm run start:dev
   
   # Production
   npm run build
   npm run start:prod
   ```

## 📚 API Documentation

Once the application is running, visit:
- **Swagger UI**: http://localhost:3000/api/v1/docs
- **OpenAPI JSON**: http://localhost:3000/api/v1/docs-json

## 🔐 Authentication

The API uses JWT-based authentication with the following endpoints:

- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh access token
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password with token
- `POST /auth/change-password` - Change password (authenticated)
- `GET /auth/verify-email/:token` - Verify email address

## 👥 User Roles

- **ADMIN**: Full system access
- **MANAGER**: Company and project management
- **USER**: Standard user access
- **GUEST**: Limited read-only access

## 📊 Database Schema

### Core Entities
- **Users**: User accounts and profiles
- **Companies**: Multi-tenant company structure
- **Projects**: Project management and tracking
- **Tasks**: Task assignment and progress
- **AuditLogs**: Activity tracking and compliance
- **Notifications**: User notifications

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | development |
| `PORT` | Server port | 3000 |
| `DB_HOST` | Database host | localhost |
| `DB_PORT` | Database port | 5432 |
| `DB_USERNAME` | Database username | postgres |
| `DB_PASSWORD` | Database password | password |
| `DB_DATABASE` | Database name | corporate_api |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_REFRESH_SECRET` | JWT refresh secret | - |

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📦 Deployment

### Docker Production

```bash
# Build and start
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose logs -f app

# Scale services
docker-compose up -d --scale app=3
```

### Manual Production

```bash
# Build application
npm run build

# Start with PM2
pm2 start dist/main.js --name "corporate-api"

# Or with Node.js
NODE_ENV=production node dist/main.js
```

## 🔍 Monitoring

### Health Checks
- `GET /health` - Complete health check
- `GET /health/ready` - Readiness probe
- `GET /health/live` - Liveness probe

### Metrics
- Application metrics available at `/metrics` (if enabled)
- Database connection monitoring
- Memory and CPU usage tracking

## 🛡 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: API abuse protection
- **Input Validation**: Comprehensive data validation
- **SQL Injection Protection**: TypeORM query builder
- **XSS Protection**: Input sanitization
- **CSRF Protection**: Cross-site request forgery prevention

## 📝 API Examples

### Authentication
```bash
# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get profile (authenticated)
curl -X GET http://localhost:3000/api/v1/users/profile \
  -H "Authorization: Bearer <token>"
```

### Project Management
```bash
# Create project
curl -X POST http://localhost:3000/api/v1/projects \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"New Project","description":"Project description"}'

# Get projects
curl -X GET http://localhost:3000/api/v1/projects \
  -H "Authorization: Bearer <token>"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API examples

## 🔄 Changelog

### v1.0.0
- Initial release
- Complete authentication system
- User and company management
- Project and task management
- Audit logging
- API documentation
- Docker support
