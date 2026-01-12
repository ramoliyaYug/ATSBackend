const mongoose = require("mongoose")

const companySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Please provide a company name"],
            unique: true,
            trim: true,
            index: true,
        },
        description: {
            type: String,
            default: "",
        },
        website: {
            type: String,
            match: [/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/, "Invalid website URL"],
            default: null,
        },
        industry: {
            type: String,
            default: "",
        },
        location: {
            city: String,
            state: String,
            country: String,
        },
        admin: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
        jobsPosted: {
            type: Number,
            default: 0,
        },
        createdAt: {
            type: Date,
            default: Date.now,
            index: true,
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true },
)

companySchema.index({ admin: 1 })
companySchema.index({ name: 1 })

module.exports = mongoose.model("Company", companySchema)
