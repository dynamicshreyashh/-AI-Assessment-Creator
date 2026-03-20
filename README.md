# 🧠 VedaAI – AI Assessment Creator

An AI-powered full-stack application that allows teachers to generate structured exam papers dynamically using a queue-based backend architecture and real-time updates.

---

## 🚀 Live Demo

- Frontend: https://your-frontend-url.vercel.app
- Backend: https://your-backend-url.onrender.com

---

## 📌 Features

### 📝 Assignment Creation
- Create assignments with:
  - Due date
  - Number of questions
  - Marks per question
  - Question types (MCQ, short, long)
  - Additional instructions
  - Optional file upload

---

### 🤖 AI Question Generation
- Structured prompt engineering
- Strict JSON response format
- Generates:
  - Sections (A, B, etc.)
  - Questions
  - Difficulty (easy, medium, hard)
  - Marks

---

### ⚙️ Backend Architecture
- Node.js + Express (TypeScript)
- MongoDB for persistence
- Redis for queue + caching
- BullMQ for background job processing
- WebSocket (Socket.IO) for real-time updates

---

### 📡 Real-time Updates
- Assignment status flow:

pending → processing → completed

- Live UI updates via WebSocket

---

### 📄 Output Experience
- Clean exam-paper UI
- Student info section (Name, Roll, Section)
- Section-based questions
- Difficulty badges
- Marks display

---

### 📥 PDF Export (Bonus)
- Download generated exam paper as PDF
- Maintains structured layout

---

## 🧠 System Architecture

Frontend (Next.js)
↓
Backend API (Express)
↓
BullMQ Queue (Redis)
↓
Worker (AI Processing)
↓
MongoDB (Store Result)
↓
WebSocket → Frontend Update


---

## 🛠️ Tech Stack

### Frontend
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Zustand
- Socket.IO Client

### Backend
- Node.js + Express
- TypeScript
- MongoDB (Mongoose)
- Redis
- BullMQ
- Socket.IO

### AI
- Prompt Engineering
- Structured JSON Parsing (Zod validation)

---

## 📂 Project Structure

frontend/
├── app/
├── components/
├── lib/
├── store/

backend/
├── src/
│ ├── controllers/
│ ├── models/
│ ├── queues/
│ ├── workers/
│ ├── websocket/
│ └── utils/


---

## ⚙️ Setup Instructions

### 1️⃣ Clone Repository
```bash
git clone https://github.com/your-username/veda-ai.git
cd veda-ai

