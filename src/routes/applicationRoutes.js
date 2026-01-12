const express = require("express")
const {
    applyToJob,
    getJobApplications,
    getCandidateApplications,
    getApplication,
    updateApplicationStatus,
    addNote,
} = require("../controllers/applicationController")
const { protect, authorize } = require("../middlewares/auth")

const router = express.Router()

router.post("/apply", protect, authorize("candidate"), applyToJob)
router.get("/candidate/my-applications", protect, authorize("candidate"), getCandidateApplications)

router.get("/job/:jobId", protect, authorize("recruiter", "recruiter_member"), getJobApplications)
router.get("/:id", protect, getApplication)
router.put("/:id/status", protect, authorize("recruiter", "recruiter_member"), updateApplicationStatus)
router.post("/:id/notes", protect, authorize("recruiter", "recruiter_member"), addNote)

module.exports = router
