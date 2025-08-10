# WhatsApp Clone
![Node.js](https://img.shields.io/badge/Node.js-18.x-green)
![Express](https://img.shields.io/badge/Express.js-Backend-lightgrey)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen)
![Author](https://img.shields.io/badge/Author-Nalla%20Anil%20Kumar-blue)

A full-stack WhatsApp Web clone built with Node.js, Express, MongoDB, and React.

## 🚀 Features
- Real-time messaging using Socket.IO
- WhatsApp-style UI (HTML/CSS or Tailwind)
- MongoDB for message storage
- API to send and fetch messages
- Responsive design

## 📂 Project Structure
```
backend/   # Node.js + Express + Socket.IO + MongoDB
frontend/  # React UI with WhatsApp styling
```

## ⚙️ Installation

### 1. Clone the repository
```bash
git clone https://github.com/NALLAANILKUMAR/whatapp_clone.git
cd whatapp_clone
```

### 2. Install dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Environment Variables
Create a `.env` file in the backend folder with:
```
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority
PORT=8000
```

### 4. Run the app
#### Backend
```bash
cd backend
npm run dev
```
#### Frontend
```bash
cd frontend
npm run dev
```

Visit the frontend in your browser at `http://localhost:5173`.

## 📦 Deployment
You can deploy the backend to [Render](https://render.com/) and the frontend to [Netlify](https://www.netlify.com/) or [Vercel](https://vercel.com/).

---
**Author:** ANIL KUMAR
