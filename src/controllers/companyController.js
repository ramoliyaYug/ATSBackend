const Company = require("../models/Company")
const User = require("../models/User")

exports.getCompany = async (req, res, next) => {
    try {
        const company = await Company.findById(req.params.id)
            .populate("admin", "firstName lastName email")
            .populate("members", "firstName lastName email role")

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company not found",
            })
        }

        res.json({
            success: true,
            data: company,
        })
    } catch (error) {
        next(error)
    }
}

exports.updateCompany = async (req, res, next) => {
    try {
        const { name, description, website, industry, location } = req.body

        const company = await Company.findById(req.params.id)

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company not found",
            })
        }

        // Check if user is company admin
        if (company.admin.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to update this company",
            })
        }

        // Update fields
        if (name) company.name = name
        if (description) company.description = description
        if (website) company.website = website
        if (industry) company.industry = industry
        if (location) company.location = location

        await company.save()

        res.json({
            success: true,
            message: "Company updated successfully",
            data: company,
        })
    } catch (error) {
        next(error)
    }
}

exports.addTeamMember = async (req, res, next) => {
    try {
        const { email, firstName, lastName } = req.body

        const company = await Company.findById(req.params.id)

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company not found",
            })
        }

        // Check if user is company admin
        if (company.admin.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Not authorized",
            })
        }

        // Create new recruiter member
        const newMember = new User({
            email,
            firstName,
            lastName,
            role: "recruiter_member",
            company: company._id,
            password: Math.random().toString(36).slice(-8), // Temporary password
        })

        await newMember.save()

        company.members.push(newMember._id)
        await company.save()

        res.status(201).json({
            success: true,
            message: "Team member added successfully",
            data: newMember,
        })
    } catch (error) {
        next(error)
    }
}
