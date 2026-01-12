const mongoose = require("mongoose")

const applicationSchema = new mongoose.Schema(
    {
        candidate: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true,
        },
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },
        resumeUrl: {
            type: String,
            required: [true, "Please provide a resume URL"],
        },
        coverLetter: {
            type: String,
            default: "",
        },
        status: {
            type: String,
            enum: ["APPLIED", "SHORTLISTED", "INTERVIEW", "OFFER", "REJECTED"],
            default: "APPLIED",
        },
        statusHistory: [
            {
                status: {
                    type: String,
                    enum: ["APPLIED", "SHORTLISTED", "INTERVIEW", "OFFER", "REJECTED"],
                },
                changedAt: {
                    type: Date,
                    default: Date.now,
                },
                changedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
            },
        ],
        notes: [
            {
                content: String,
                addedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
                addedAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
        createdAt: {
            type: Date,
            default: Date.now,
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true },
)

applicationSchema.index({ candidate: 1, job: 1 }, { unique: true })
applicationSchema.index({ job: 1, status: 1 })

module.exports = mongoose.model("Application", applicationSchema)
