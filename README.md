Smart School Connect 🎓

About the Project

Smart School Connect is a MERN Stack web application designed to improve communication between teachers, parents, and students. It helps manage homework, messages, student progress, and AI-powered learning assistance in one platform.

Live Link

https://smart-school-connect-pi.vercel.app/

Technologies Used

Frontend:

- React.js
- JavaScript
- HTML & CSS
- Redux

Backend:

- Node.js
- Express.js
- MongoDB

Authentication & AI:

- Firebase Authentication
- Groq AI
- Google Gemini AI

Main Features

- Student: View dashboard, homework, messages, and AI learning assistance.
- Teacher: Manage homework, communicate with students and parents, and view student progress reports.
- Parent: Track children's homework, split tasks into subtasks, communicate with teachers, and generate AI-powered progress reports.
- AI Assistant: Provides learning support and helps generate student progress summaries.

Project Structure

Smart-School-Connect/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── redux/
│       ├── services/
│       └── assets/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── routes/
│
└── README.md

Installation and Setup

1. Clone the repository

git clone <your-repository-url>

2. Install frontend dependencies

cd frontend
npm install
npm run dev

3. Install backend dependencies

cd backend
npm install
npm start

4. Environment Variables

Configure your ".env" file with the required MongoDB, Firebase, Groq, and Gemini credentials.

Purpose

This project was developed as a course final project to make school communication and homework management easier through technology and AI.