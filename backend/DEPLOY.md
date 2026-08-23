# FurniShop ERP Deployment Guide

## Option 1: Deploy Locally (Your Server)
1. Build frontend: cd frontend && npm run build
2. Copy frontend/dist to backend/public
3. Start backend: cd backend && NODE_ENV=production node src/server.js

## Option 2: Deploy to Cloud

### Frontend (Vercel/Netlify)
1. Push frontend folder to GitHub
2. Connect to Vercel
3. Build command: npm run build
4. Output: dist

### Backend (Render/Railway/Heroku)
1. Push backend folder to GitHub
2. Connect to Render
3. Start command: node src/server.js

## Option 3: Docker
docker-compose up

## Environment Variables Needed:
- DATABASE_URL=postgresql://user:password@host:5432/dbname
- JWT_SECRET=your-secret-key
- PORT=3000
