# RescueAI Installation & Deployment Guide

## 📋 Prerequisites

- **Docker 20.10+** and **Docker Compose v2+**
- **Node.js 18+** and **npm 8+** (for local frontend dev)
- **Python 3.10+** (for local backend dev)
- **PostgreSQL 12+** with PostGIS extension
- **Redis 6+**
- **Git**

## 🚀 Option 1: Quick Start with Docker (Recommended)

### 1. Clone Repository
```bash
git clone https://github.com/resqon/rescueai.git
cd rescueai
```

### 2. Configure Environment
```bash
# Create backend env file
cat > backend/.env << EOF
DATABASE_URL=postgresql://rescueai:password@postgres:5432/rescueai
REDIS_URL=redis://redis:6379/0
JWT_SECRET_KEY=your-super-secret-key-change-this
OPENAI_API_KEY=sk-your-openai-key
FIREBASE_CREDENTIALS={}
MAPBOX_TOKEN=pk-your-mapbox-token
DEBUG=false
EOF

# Create frontend env file
cat > frontend/.env.local << EOF
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
VITE_MAPBOX_TOKEN=pk-your-mapbox-token
VITE_OPENAI_API_KEY=sk-your-openai-key
EOF
```

### 3. Build and Start Services
```bash
docker-compose up -d

# Wait for services to start
sleep 10

# Initialize database
docker exec rescueai-backend python -m alembic upgrade head

# Seed admin user (optional)
docker exec rescueai-backend python app/create_admin.py
```

### 4. Access Applications
- **Frontend**: http://localhost:3000 (or :5173)
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Database**: localhost:5432
- **Redis**: localhost:6379

## 🔧 Option 2: Local Development Setup

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate
# On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Update database URL for local PostgreSQL
export DATABASE_URL=postgresql://postgres:password@localhost:5432/rescueai

# Run migrations
alembic upgrade head

# Create tables and seed data
python app/create_tables.py

# Start backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Start development server
npm run dev
```

### PostgreSQL Setup (Local)

```bash
# Using Docker
docker run --name rescueai-postgres \
  -e POSTGRES_USER=rescueai \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=rescueai \
  -p 5432:5432 \
  -d postgis/postgis:13-3.1

# Or using local installation
createdb -U postgres rescueai
psql -U postgres -d rescueai -c "CREATE EXTENSION postgis;"
```

### Redis Setup (Local)

```bash
# Using Docker
docker run --name rescueai-redis \
  -p 6379:6379 \
  -d redis:latest

# Or using local installation (macOS)
brew install redis
redis-server
```

## 📋 Test Credentials

### Citizen Account
```
Email: citizen@test.com
Password: TestPassword123!
```

### Responder Account
```
Email: responder@test.com
Password: TestPassword123!
```

### Admin Account
```
Email: admin@test.com
Password: TestPassword123!
```

## 🔑 Environment Configuration Details

### Backend Variables (.env)

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost/rescueai` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379/0` |
| `JWT_SECRET_KEY` | Secret for JWT signing | `your-secret-key-min-32-chars` |
| `JWT_ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration (minutes) | `30` |
| `OPENAI_API_KEY` | OpenAI API key for LLM | `sk-...` |
| `FIREBASE_CREDENTIALS` | Firebase service account JSON | `{}` |
| `MAPBOX_TOKEN` | Mapbox API token | `pk-...` |
| `CORS_ORIGINS` | Allowed CORS origins | `http://localhost,http://localhost:3000` |
| `DEBUG` | Debug mode | `false` |
| `LOG_LEVEL` | Logging level | `INFO` |

### Frontend Variables (.env.local)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:8000` |
| `VITE_WS_URL` | WebSocket server URL | `ws://localhost:8000` |
| `VITE_MAPBOX_TOKEN` | Mapbox API token | `pk-...` |
| `VITE_OPENAI_API_KEY` | OpenAI API key | `sk-...` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | `rescueai-prod` |
| `VITE_FIREBASE_API_KEY` | Firebase API key | `AIza...` |

## 🗄️ Database Initialization

### Create Tables
```bash
# Using alembic migrations (recommended)
alembic upgrade head

# Or manually
python app/create_tables.py
```

### Seed Sample Data
```bash
python app/scripts/seed_rescue_users.py
```

### Create Default Admin User
```bash
python app/create_admin.py
# Follow prompts to set email and password
```

## 📊 Verifying Installation

### Backend Health Check
```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-03-08T10:30:00Z"
}
```

### Frontend Health Check
```bash
curl http://localhost:3000
# Should return HTML page
```

### API Documentation
Visit: http://localhost:8000/docs

## 🐳 Docker Troubleshooting

### View logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker logs rescueai-postgres
```

### Rebuild containers
```bash
docker-compose down
docker-compose up -d --build
```

### Clear volumes (reset database)
```bash
docker-compose down -v
docker-compose up -d
```

### Force recreation
```bash
docker-compose down
docker system prune -f
docker-compose up -d
```

## 📦 Production Deployment

### AWS Deployment

```bash
# Build Docker images
docker build -t rescueai-frontend -f frontend/Dockerfile .
docker build -t rescueai-backend -f backend/Dockerfile .

# Push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin [account].dkr.ecr.us-east-1.amazonaws.com
docker tag rescueai-frontend:latest [account].dkr.ecr.us-east-1.amazonaws.com/rescueai-frontend:latest
docker push [account].dkr.ecr.us-east-1.amazonaws.com/rescueai-frontend:latest

# Deploy with Fargate, RDS, ElastiCache
```

### Google Cloud Deployment

```bash
# Build and push to Container Registry
gcloud builds submit --tag gcr.io/[project-id]/rescueai-frontend
gcloud builds submit --tag gcr.io/[project-id]/rescueai-backend

# Deploy to Cloud Run
gcloud run deploy rescueai-frontend --image gcr.io/[project-id]/rescueai-frontend
gcloud run deploy rescueai-backend --image gcr.io/[project-id]/rescueai-backend
```

### Traditional Server (Ubuntu 20.04+)

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Clone and deploy
git clone https://github.com/resqon/rescueai.git
cd rescueai
docker-compose up -d

# Configure reverse proxy (Nginx)
sudo apt install nginx
# Copy nginx.conf to /etc/nginx/sites-available/rescueai
sudo systemctl restart nginx
```

## 🔒 Security Checklist

- [ ] Change all default passwords
- [ ] Generate new JWT secret key
- [ ] Configure HTTPS/SSL certificates
- [ ] Set up firewall rules
- [ ] Enable database backups
- [ ] Configure log monitoring
- [ ] Set up rate limiting
- [ ] Enable CORS for specific origins only
- [ ] Configure Redis password
- [ ] Regular security updates

```bash
# Generate secure JWT secret
openssl rand -hex 32
```

## 🔄 Backup and Recovery

### Database Backup
```bash
# Backup PostgreSQL
docker exec rescueai-postgres pg_dump -U rescueai rescueai > backup.sql

# Restore PostgreSQL
docker exec -i rescueai-postgres psql -U rescueai rescueai < backup.sql
```

### Automated Backups
```bash
# Add to crontab
0 2 * * * docker exec rescueai-postgres pg_dump -U rescueai rescueai > /backups/rescueai-$(date +\%Y\%m\%d).sql
```

## 📈 Performance Tuning

### Database Connection Pooling
```python
# In backend config
SQLALCHEMY_POOL_SIZE = 20
SQLALCHEMY_MAX_OVERFLOW = 40
```

### Redis Caching
```python
# Enable caching for frequently accessed data
from redis import Redis
redis_client = Redis.from_url(REDIS_URL)
```

### Frontend Optimization
```bash
npm run build
npm run preview
```

## 🆘 Common Issues & Solutions

### Issue: Port already in use
```bash
# Find and kill process
lsof -i :8000
kill -9 <PID>
```

### Issue: Database connection refused
```bash
# Check PostgreSQL status
docker ps | grep postgres
# Or
psql -U postgres -h localhost
```

### Issue: WebSocket connection failed
- Check WebSocket URL in frontend env
- Verify backend is running
- Check firewall for port 8000
- Check CORS settings in backend

### Issue: Out of disk space
```bash
docker system prune
docker images prune -a
docker volume prune
```

## 📞 Support

- **Documentation**: https://docs.rescueai.com
- **GitHub Issues**: https://github.com/resqon/rescueai/issues
- **Email**: support@rescueai.com

---

**Happy deploying! 🚀**