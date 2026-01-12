const Application = require("../models/Application")
const Job = require("../models/Job")
const User = require("../models/User")

exports.applyToJob = async (req, res, next) => {
    try {
        const { jobId, resumeUrl, coverLetter } = req.body

        if (!jobId || !resumeUrl) {
            return res.status(400).json({
                success: false,
                message: "Please provide jobId and resumeUrl",
            })
        }

        const job = await Job.findById(jobId)

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
            })
        }

        // Check if candidate already applied
        const existingApplication = await Application.findOne({
            candidate: req.user.id,
            job: jobId,
        })

        if (existingApplication) {
            return res.status(400).json({
                success: false,
                message: "You have already applied to this job",
            })
        }

        // Create application
        const application = new Application({
            candidate: req.user.id,
            job: jobId,
            company: job.company,
            resumeUrl,
            coverLetter: coverLetter || "",
            statusHistory: [
                {
                    status: "APPLIED",
                    changedAt: new Date(),
                },
            ],
        })

        await application.save()

        // Update job applicant count
        job.applicantCount += 1
        await job.save()

        res.status(201).json({
            success: true,
            message: "Applied to job successfully",
            data: application,
        })
    } catch (error) {
        next(error)
    }
}

exports.getJobApplications = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 10 } = req.query
        const jobId = req.params.jobId

        // Verify job exists and user has access
        const job = await Job.findById(jobId)

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
            })
        }

        // Check if recruiter has access to this company's jobs
        const company = job.company
        if (company.toString() !== req.user.company) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to view these applications",
            })
        }

        const filter = { job: jobId }
        if (status) filter.status = status

        const applications = await Application.find(filter)
            .populate("candidate", "firstName lastName email")
            .populate("job", "title")
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 })

        const total = await Application.countDocuments(filter)

        res.json({
            success: true,
            count: applications.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: applications,
        })
    } catch (error) {
        next(error)
    }
}

exports.getCandidateApplications = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 10 } = req.query

        const filter = { candidate: req.user.id }
        if (status) filter.status = status

        const applications = await Application.find(filter)
            .populate("job", "title company location")
            .populate("company", "name")
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 })

        const total = await Application.countDocuments(filter)

        res.json({
            success: true,
            count: applications.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: applications,
        })
    } catch (error) {
        next(error)
    }
}

exports.getApplication = async (req, res, next) => {
    try {
        const application = await Application.findById(req.params.id)
            .populate("candidate", "firstName lastName email")
            .populate("job", "title description")
            .populate("company", "name")

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found",
            })
        }

        // Check authorization (candidate or recruiter from same company)
        if (application.candidate._id.toString() !== req.user.id && application.company.toString() !== req.user.company) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to view this application",
            })
        }

        res.json({
            success: true,
            data: application,
        })
    } catch (error) {
        next(error)
    }
}

exports.updateApplicationStatus = async (req, res, next) => {
    try {
        const { status } = req.body

        if (!status) {
            return res.status(400).json({
                success: false,
                message: "Please provide a status",
            })
        }

        const application = await Application.findById(req.params.id)

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found",
            })
        }

        // Check authorization
        if (application.company.toString() !== req.user.company) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to update this application",
            })
        }

        application.status = status
        application.statusHistory.push({
            status,
            changedAt: new Date(),
            changedBy: req.user.id,
        })

        await application.save()

        res.json({
            success: true,
            message: "Application status updated successfully",
            data: application,
        })
    } catch (error) {
        next(error)
    }
}

exports.addNote = async (req, res, next) => {
    try {
        const { content } = req.body

        if (!content) {
            return res.status(400).json({
                success: false,
                message: "Please provide note content",
            })
        }

        const application = await Application.findById(req.params.id)

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found",
            })
        }

        // Check authorization
        if (application.company.toString() !== req.user.company) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to add notes to this application",
            })
        }

        application.notes.push({
            content,
            addedBy: req.user.id,
            addedAt: new Date(),
        })

        await application.save()

        res.json({
            success: true,
            message: "Note added successfully",
            data: application,
        })
    } catch (error) {
        next(error)
    }
}
