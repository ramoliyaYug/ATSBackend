const express = require("express")
const authRoutes = require("./routes/authRoutes")
const companyRoutes = require("./routes/companyRoutes")
const jobRoutes = require("./routes/jobRoutes")
const applicationRoutes = require("./routes/applicationRoutes")
const { errorHandler } = require("./middlewares/errorHandler")

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use("/api/auth", authRoutes)
app.use("/api/companies", companyRoutes)
app.use("/api/jobs", jobRoutes)
app.use("/api/applications", applicationRoutes)

app.get("/api/health", (req, res) => {
    res.json({ status: "OK", message: "ATS Backend is running" })
})

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
        path: req.path,
    })
})

app.use(errorHandler)

module.exports = app
