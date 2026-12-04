const express = require("express")
const router = express.Router()
const verifyToken = require("../middleware/authMiddleware")
const {generateAnswer} = require("../controllers/aiController")

//STUDENT AI ASSISTANT API
router.post("/", verifyToken, generateAnswer)

module.exports = router 