const express = require("express") 
const router = express.Router()
const verifyToken = require("../middleware/authMiddleware")
const {registeredUser, getStudentProfile,getLoggedInProfile, verifyLogin} = require("../controllers/authController")


//STUDENT REGISTRATION
router.post("/register", verifyToken, registeredUser)

//VERIFY LOGIN
router.get("/verify",verifyToken, verifyLogin)

//GET STUDENT PROFILE
router.get("/student/profile", verifyToken, getStudentProfile)

//GET LOGGED IN USER PROFILE
router.get("/profile", verifyToken, getLoggedInProfile)

module.exports = router