# AI Interior Mood Board Suggestion for Furniture Sets

**Company:** Sri Venkata Sai Furniture Works  
**Version:** 1.0.0  
**Last Updated:** June 2026

---

## 📋 Project Overview

A full-stack AI-powered web application that helps customers of Sri Venkata Sai Furniture Works get personalized furniture set suggestions. Instead of manually handling customer queries via calls and WhatsApp, this app centralizes the process and uses Google Gemini AI to generate complete furniture mood board suggestions based on room type, color preference, budget, and other inputs.

---

## 🚀 Features

- ✅ **AI Mood Board Generator** – Enter room details and get a complete furniture set recommendation
- ✅ **8-Section Structured Output** – Recommended Set, Items, Colours, Materials, Styling, Budget, Add-ons, Final Recommendation
- ✅ **Template Presets** – One-click presets for common scenarios (Budget Living Room, Luxury Bedroom, etc.)
- ✅ **Copy / Download TXT / Download PDF / Share** – Multiple export options for AI output
- ✅ **Generation History** – All past generations saved with search and filter
- ✅ **Feedback & Rating System** – Thumbs up/down, 1-5 star rating, and comments
- ✅ **Admin Analytics Dashboard** – KPIs, charts, quality trends, top preferences
- ✅ **Responsive UI** – Works on desktop (1280px), tablet (768px), and mobile (375px)
- ✅ **Mock Mode** – Works without Gemini API key for testing
- ✅ **Secure** – API keys in server-side environment variables only

---

## 🛠 Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite 5, Vanilla CSS |
| Backend | Node.js 18+, Express 4 |
| AI Engine | Google Gemini 1.5 Flash (via @google/generative-ai) |
| Database | SQLite (via Prisma ORM) |
| PDF Export | jsPDF |
| Icons | Lucide React |
| HTTP Client | Axios |

---

## 👥 Team Roles

| Member | Role | Responsibilities |
|--------|------|-----------------|
| Student 1 | Frontend Developer | React components, CSS design system, UI/UX |
| Student 2 | Backend & AI Engineer | Express API, Gemini integration, Prisma/SQLite |
| Student 3 | Testing & Deployment | Test cases, documentation, deployment setup |

---

## 📁 Folder Structure

```
AI Interior Mood Board Suggestion for Furniture Sets/
├── frontend/                   # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   │   ├── MoodBoardOutput.jsx
│   │   │   ├── FeedbackWidget.jsx
│   │   │   └── ToastProvider.jsx
│   │   ├── pages/              # Page-level components
│   │   │   ├── Home.jsx
│   │   │   ├── History.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── App.jsx             # Root component with routing
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Global CSS design system
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/                    # Node.js + Express backend
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.js             # Template seed data
│   ├── routes/
│   │   └── api.js              # All API routes
│   ├── services/
│   │   └── aiService.js        # Gemini AI integration
│   ├── server.js               # Express entry point
│   ├── .env                    # Environment variables (not committed)
│   ├── .env.example            # Environment variable template
│   └── package.json
│
├── tests/
│   ├── api.test.js             # Jest + Supertest API tests
│   └── test-cases.md           # Manual test cases (60 test cases)
│
└── docs/
    └── README.md               # This file
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js 18 or higher
- npm 9 or higher
- A Google Gemini API Key (optional — works with mock responses without one)

### Step 1: Clone / Open the Project

```bash
cd "AI Interior Mood Board Suggestion for Furniture Sets"
```

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
# Edit .env and add your GEMINI_API_KEY
# (The app works without it using mock responses)

# Initialize database
npx prisma migrate dev --name init

# Seed with default templates
node prisma/seed.js

# Start development server
npm run dev
# Backend runs at http://localhost:5000
```

### Step 3: Frontend Setup

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend runs at http://localhost:5173
```

### Step 4: Open the App

Visit **http://localhost:5173** in your browser.

---

## 🔑 Environment Variable Setup

Edit `backend/.env`:

```env
# AI API Key (Google Gemini)
# Get your key from: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL="file:./dev.db"

# CORS Origin
CORS_ORIGIN=http://localhost:5173
```

> **IMPORTANT:** Never commit `.env` to version control. It is already in `.gitignore`.

---

## 🔌 API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/generate` | Generate AI mood board |
| GET | `/api/history` | Get all generations (newest first) |
| GET | `/api/history/:id` | Get single generation details |
| POST | `/api/feedback` | Save feedback/rating |
| GET | `/api/analytics/quality` | Get quality metrics |
| GET | `/api/admin/analytics` | Get full admin analytics |
| GET | `/api/templates` | Get all preset templates |
| POST | `/api/templates` | Create new template (admin) |
| GET | `/health` | Health check |

### POST /api/generate — Request Body

```json
{
  "roomType": "Living Room",
  "colourPreference": "Brown and Cream",
  "budget": 75000,
  "primaryContext": "Family home in Visakhapatnam, 14x16 feet room",
  "requirements": "3-seater sofa, center table, TV unit, bookshelf",
  "constraints": "No bright colors, easy to clean, solid wood preferred"
}
```

---

## 🧪 Running Tests

```bash
cd backend
npm test
```

The test suite covers:
- All 8 API routes
- Input validation (empty, invalid, edge cases)
- Error handling (404, 400, etc.)
- Integration with database (Prisma/SQLite)

---

## 🚀 Deployment Guide

### Option 1: Single-Server Deployment

Build the frontend and serve it from the Express server:

```bash
# Build frontend
cd frontend
npm run build
# Copy dist/ folder to backend/public/

# In backend/server.js, add static serving:
# app.use(express.static(path.join(__dirname, 'public')))

# Start backend
cd backend
npm start
```

### Option 2: Separate Deployments

1. **Frontend** → Deploy to Vercel or Netlify
   - Set `VITE_API_URL` to your backend URL
   - Update CORS_ORIGIN in backend

2. **Backend** → Deploy to Railway, Render, or Heroku
   - Set all environment variables in the hosting dashboard
   - Use PostgreSQL instead of SQLite in production (change Prisma provider)

### Environment Variables for Production

```env
NODE_ENV=production
GEMINI_API_KEY=your_production_api_key
DATABASE_URL=postgresql://user:password@host:5432/dbname
CORS_ORIGIN=https://your-frontend-domain.vercel.app
PORT=5000
```

---

## 📖 Abstract

Sri Venkata Sai Furniture Works traditionally handles customer furniture inquiries manually through phone calls, WhatsApp messages, and physical showroom visits. This creates challenges in providing consistent, personalized, and timely recommendations, particularly for customers wanting complete room furniture sets.

This project develops an AI-powered web application that digitalizes and automates the furniture recommendation process. Customers input their room specifications, budget, color preferences, and requirements, and the system generates comprehensive furniture mood board suggestions using the Google Gemini AI API. The application maintains a history of all recommendations, collects customer feedback, and provides business analytics to help management understand customer preferences and AI quality trends.

---

## 🎯 Objectives

1. Automate manual furniture recommendation process
2. Generate consistent, AI-powered complete furniture set suggestions
3. Save and manage all customer interaction history
4. Collect structured customer feedback and ratings
5. Provide actionable analytics for business decision-making
6. Deliver a responsive, mobile-friendly web interface

---

## 🔗 Links

- **Demo URL:** [Coming Soon — Deploy and update here]
- **GitHub Repository:** [Coming Soon — Add your repo URL here]
- **Company:** Sri Venkata Sai Furniture Works

---

## 📄 Literature Survey

*(To be completed by the student team)*

Relevant topics to research:
- AI in retail and e-commerce personalization
- Interior design recommendation systems
- Large Language Model (LLM) prompt engineering
- Furniture e-commerce trends in India

---

## 🏗 Architecture

```
User Browser
     │
     ▼
React Frontend (Vite)         [Port 5173]
     │  REST API via Axios
     ▼
Express Backend               [Port 5000]
     │  ├── /api/generate ──► Google Gemini API
     │  ├── /api/history
     │  ├── /api/feedback
     │  ├── /api/analytics
     │  └── /api/templates
     ▼
Prisma ORM
     │
     ▼
SQLite Database (dev.db)
```

---

*Sri Venkata Sai Furniture Works | AI Mood Board System | v1.0.0*
