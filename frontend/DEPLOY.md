# FurniShop ERP Deployment

## Option 1: Run Locally (Simple)
1. Backend: cd backend && node src/server.js
2. Frontend: cd frontend && npm run preview

## Option 2: Serve Frontend from Backend
1. Copy frontend/dist to backend/public
2. Start backend: 
ode src/server.js
3. Access at: http://localhost:3000

## Option 3: Deploy to Cloud
### Frontend (Vercel)
- Push frontend to GitHub
- Import in Vercel
- Build: npm run build
- Output: dist

### Backend (Render)
- Push backend to GitHub
- Create Web Service on Render
- Build: npm install
- Start: node src/server.js

### Database (Supabase/Neon)
- Use hosted PostgreSQL
- Set DATABASE_URL env variable

## Environment Variables
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=your-secret-key
PORT=3000
NODE_ENV=production
