# FinTrack Architecture

## Overview
FinTrack is a full-stack financial tracking application built with the MERN stack plus Python ML services.

## Architecture Components

### Frontend (Client)
- **Technology**: React.js with Vite
- **Location**: `/client/`
- **Structure**:
  - `components/` - Reusable UI components
  - `pages/` - Route-based page components
  - `hooks/` - Custom React hooks
  - `context/` - React context providers
  - `utils/` - Helper functions

### Backend (Server)
- **Technology**: Node.js with Express
- **Location**: `/server/`
- **Structure**:
  - `config/` - Database and configuration setup
  - `controllers/` - Business logic handlers
  - `middleware/` - Auth, validation, error handling
  - `models/` - MongoDB/Mongoose schemas
  - `routes/` - API route definitions
  - `services/` - External services (email, PDF generation)
  - `utils/` - Helper utilities

### ML Service
- **Technology**: Python with Flask/FastAPI
- **Location**: `/ml-service/`
- **Purpose**: AI-powered financial analysis and predictions
- **Structure**:
  - `models/` - Trained ML models
  - `notebooks/` - Data exploration and experimentation
  - `app.py` - Flask application entry point

## Data Flow
1. User interacts with React frontend
2. Frontend makes API calls to Node.js backend
3. Backend processes requests, interacts with MongoDB
4. For AI features, backend calls Python ML service
5. ML service returns predictions/analysis
6. Results flow back through backend to frontend

## Deployment Architecture
- Frontend: Static hosting (Netlify/Vercel)
- Backend: Cloud hosting (AWS/Heroku)
- ML Service: Containerized microservice
- Database: MongoDB Atlas
