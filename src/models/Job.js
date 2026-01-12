const mongoose = require("mongoose")

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Please provide a job title"],
            trim: true,
        },
        description: {
            type: String,
            required: [true, "Please provide a job description"],
        },
        requirements: [String],
        location: {
            type: String,
            required: [true, "Please provide a location"],
        },
        salary: {
            min: Number,
            max: Number,
            currency: {
                type: String,
                default: "USD",
            },
        },
        jobType: {
            type: String,
            enum: ["full-time", "part-time", "contract", "internship"],
            default: "full-time",
        },
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },
        postedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        status: {
            type: String,
            enum: ["OPEN", "CLOSED"],
            default: "OPEN",
        },
        applicantCount: {
            type: Number,
            default: 0,
        },
        closedAt: {
            type: Date,
            default: null,
        },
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

jobSchema.index({ company: 1, status: 1 })
jobSchema.index({ title: "text", description: "text" })

module.exports = mongoose.model("Job", jobSchema)
