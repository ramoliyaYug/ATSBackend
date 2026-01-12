const Job = require("../models/Job")
const Company = require("../models/Company")

exports.createJob = async (req, res, next) => {
    try {
        const { title, description, requirements, location, salary, jobType } = req.body

        if (!title || !description || !location) {
            return res.status(400).json({
                success: false,
                message: "Please provide title, description, and location",
            })
        }

        const company = await Company.findById(req.params.companyId)

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company not found",
            })
        }

        // Check if user is part of the company
        if (company.admin.toString() !== req.user.id && !company.members.includes(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to create jobs for this company",
            })
        }

        const job = new Job({
            title,
            description,
            requirements: requirements || [],
            location,
            salary: salary || {},
            jobType: jobType || "full-time",
            company: company._id,
            postedBy: req.user.id,
        })

        await job.save()

        // Update company job count
        company.jobsPosted += 1
        await company.save()

        res.status(201).json({
            success: true,
            message: "Job created successfully",
            data: job,
        })
    } catch (error) {
        next(error)
    }
}

exports.getCompanyJobs = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 10 } = req.query

        const filter = { company: req.params.companyId }
        if (status) filter.status = status

        const jobs = await Job.find(filter)
            .populate("postedBy", "firstName lastName email")
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 })

        const total = await Job.countDocuments(filter)

        res.json({
            success: true,
            count: jobs.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: jobs,
        })
    } catch (error) {
        next(error)
    }
}

exports.getJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id)
            .populate("company", "name website")
            .populate("postedBy", "firstName lastName email")

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
            })
        }

        res.json({
            success: true,
            data: job,
        })
    } catch (error) {
        next(error)
    }
}

exports.updateJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id)

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
            })
        }

        // Check if user posted this job
        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to update this job",
            })
        }

        const { title, description, requirements, location, salary, jobType, status } = req.body

        if (title) job.title = title
        if (description) job.description = description
        if (requirements) job.requirements = requirements
        if (location) job.location = location
        if (salary) job.salary = salary
        if (jobType) job.jobType = jobType
        if (status) {
            job.status = status
            if (status === "CLOSED") {
                job.closedAt = new Date()
            }
        }

        await job.save()

        res.json({
            success: true,
            message: "Job updated successfully",
            data: job,
        })
    } catch (error) {
        next(error)
    }
}

exports.deleteJob = async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id)

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found",
            })
        }

        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to delete this job",
            })
        }

        await Job.findByIdAndDelete(req.params.id)

        res.json({
            success: true,
            message: "Job deleted successfully",
        })
    } catch (error) {
        next(error)
    }
}
