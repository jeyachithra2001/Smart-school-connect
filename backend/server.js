const dotenv = require("dotenv")
dotenv.config()

const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")
const authRoutes = require("./routes/authRoutes")
const studentRoutes = require("./routes/studentRoutes")
const homeworkRoutes = require("./routes/homeworkRoutes")
const messageRoutes = require("./routes/messageRoutes")
const aiRoutes = require("./routes/aiRoutes")
const classRoutes = require("./routes/classRoutes")
const parentRoutes = require("./routes/parentRoutes")
const parentAIRoutes = require("./routes/parentAIRoutes")
const teacherProgressReportRoutes = require("./routes/teacherProgressReportRouter")
const notificationRoutes = require("./routes/notificationRoutes")
const teacherAIRoutes = require("./routes/teacherAIRoutes")
const teacherDashboardRoutes = require("./routes/teacherDashboardRoutes")

const app = express()

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    process.env.VERCEL__DOMAIN 
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json())

app.use("/api/auth", authRoutes),
    app.use("/api/student", studentRoutes)
app.use("/api/student/homework", homeworkRoutes)
app.use("/api/student/messages", messageRoutes)
app.use("/api/student/ai", aiRoutes)
app.use("/api/teacher/classes", classRoutes)
app.use("/api/messages", messageRoutes)
app.use("/api/parent", parentRoutes)
app.use("/api/parent/ai", parentAIRoutes)
app.use("/api/teacher/progress-reports", teacherProgressReportRoutes)
app.use("/api/notifications", notificationRoutes)
app.use("/api/teacher/dashboard", teacherDashboardRoutes)
app.use("/api/teacher/ai", teacherAIRoutes)

app.get("/", (req, res) => {
    res.status(200).json({ success: true, message: "Smart school connect backend is running" })
})

app.get("/api/health", (req, res) => {
    res.status(200).json({ success: true, message: "Backend is working", database: "Check mongodb connection in terminal" })
})

const startServer = async () => {
    try {
        await connectDB()
        const PORT = process.env.PORT || 5000
        app.listen(PORT, () => console.log(`Server running in port ${PORT}`))
    } catch (error) {
        console.log("Server startup failed: ", error.message)
        process.exit(1)
    }
}

startServer()