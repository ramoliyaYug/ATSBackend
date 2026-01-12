const express = require("express")
const { createJob, getCompanyJobs, getJob, updateJob, deleteJob } = require("../controllers/jobController")
const { protect, authorize } = require("../middlewares/auth")

const router = express.Router()

router.post("/:companyId", protect, authorize("recruiter", "recruiter_member"), createJob)
router.get("/company/:companyId", protect, getCompanyJobs)
router.get("/:id", protect, getJob)
router.put("/:id", protect, authorize("recruiter", "recruiter_member"), updateJob)
router.delete("/:id", protect, authorize("recruiter", "recruiter_member"), deleteJob)

module.exports = router
