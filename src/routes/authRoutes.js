const express = require("express")
const { registerRecruiter, registerCandidate, login, getMe } = require("../controllers/authController")
const { protect } = require("../middlewares/auth")

const router = express.Router()

router.post("/register/recruiter", registerRecruiter)
router.post("/register/candidate", registerCandidate)
router.post("/login", login)
router.get("/me", protect, getMe)

module.exports = router
