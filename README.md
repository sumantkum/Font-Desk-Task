# Frontdesk AI Supervisor System

A human-in-the-loop AI supervisor system that escalates unknown questions to human supervisors and learns from their responses.

## 🚀 Features

- 🤖 AI agent with initial knowledge base
- 👥 Human supervisor escalation
- 📚 Dynamic knowledge base learning
- ⏰ Automatic timeout handling
- 📱 Real-time supervisor dashboard
- 🎯 Clean, modular architecture

## 🛠 Tech Stack

### Backend
- Node.js + Express.js
- MongoDB with Mongoose
- ES6 Modules
- Modern async/await patterns

### Frontend
- React 18 with functional components
- Custom hooks for state management
- Tailwind CSS for styling
- Vite for fast development

## 📦 Installation

### Prerequisites
- Node.js 18+
- MongoDB 6+
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI
npm run dev
