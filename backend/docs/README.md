# FurniShop ERP - Complete API Documentation

## Overview
FurniShop is a multi-tenant Retail ERP system for furniture businesses.
Built with Node.js, Express, PostgreSQL, and React.

## Tech Stack
- **Backend**: Node.js 22, Express 5, PostgreSQL 18
- **Frontend**: React 19, Vite 8, Tailwind CSS 4
- **Security**: JWT, Argon2id, AES-256-GCM, RBAC
- **Database**: 44 tables, 35+ indexes, CHECK constraints
- **Infrastructure**: Docker, Jest, CI/CD ready

## Features
- Multi-store inventory management
- POS system with real-time stock sync
- Order lifecycle (pending → delivered)
- Stock transfers between stores
- Purchase orders & supplier management
- Refunds & invoice generation
- Multi-currency support (KES, USD, EUR, GBP, TZS, UGX, NGN)
- Internationalization (English, Swahili)
- SaaS multi-tenancy with plans & subscriptions
- Feature flags per organization
- Role-based access control (6 roles, 29 permissions)
- Audit trails with hash-chain integrity
- Analytics dashboard with PDF reports
- API versioning (v1)

## Quick Start
\\\ash
cd backend
npm install
npx knex migrate:latest
npx knex seed:run
npm start
\\\

## Environment Variables
Copy .env.example to .env and fill in your values.

## Testing
\\\ash
npm test
\\\

## Docker
\\\ash
docker-compose up -d
\\\

## API Version
Current: v1
Base URL: http://localhost:3000/api/v1
