const app = require("./app")
const connectDB = require("./config/database")
require("dotenv").config()

const PORT = process.env.PORT || 5000

// Connect to MongoDB
connectDB()

// Start server
const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`)
})

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
    console.error(`Error: ${err.message}`)
    server.close(() => process.exit(1))
})
