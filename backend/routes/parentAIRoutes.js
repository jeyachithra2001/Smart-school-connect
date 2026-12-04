const express = require("express"); 
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware")
const {generateProgressSummary} = require("../controllers/parentAIController")

router.post("/generate-summary", verifyToken, generateProgressSummary)

module.exports = router