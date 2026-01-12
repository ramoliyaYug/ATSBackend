const express = require("express")
const { getCompany, updateCompany, addTeamMember } = require("../controllers/companyController")
const { protect, authorize } = require("../middlewares/auth")

const router = express.Router()

router.get("/:id", protect, getCompany)
router.put("/:id", protect, authorize("recruiter"), updateCompany)
router.post("/:id/team-members", protect, authorize("recruiter"), addTeamMember)

module.exports = router
