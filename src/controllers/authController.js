const User = require("../models/User")
const Company = require("../models/Company")
const jwt = require("jsonwebtoken")

const generateToken = (user) => {
    return jwt.sign({ id: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || "7d",
    })
}

exports.registerRecruiter = async (req, res, next) => {
    try {
        const { email, password, firstName, lastName, companyName, industry, location } = req.body

        // Validation
        if (!email || !password || !firstName || !lastName || !companyName) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            })
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already registered",
            })
        }

        // Create company
        const company = new Company({
            name: companyName,
            industry: industry || "",
            location: location || {},
            admin: null, // Will set after user is created
        })

        // Create user
        const user = new User({
            email,
            password,
            firstName,
            lastName,
            role: "recruiter",
            company: company._id,
        })

        // Set company admin to this user
        company.admin = user._id
        company.members.push(user._id)

        await user.save()
        await company.save()

        // Generate token
        const token = generateToken(user)

        res.status(201).json({
            success: true,
            message: "Recruiter registered successfully",
            token,
            user: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                company: company._id,
            },
        })
    } catch (error) {
        next(error)
    }
}

exports.registerCandidate = async (req, res, next) => {
    try {
        const { email, password, firstName, lastName } = req.body

        if (!email || !password || !firstName || !lastName) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            })
        }

        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already registered",
            })
        }

        const user = new User({
            email,
            password,
            firstName,
            lastName,
            role: "candidate",
        })

        await user.save()

        const token = generateToken(user)

        res.status(201).json({
            success: true,
            message: "Candidate registered successfully",
            token,
            user: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
        })
    } catch (error) {
        next(error)
    }
}

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password",
            })
        }

        // Get user and explicitly select password field
        const user = await User.findOne({ email }).select("+password")

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            })
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password)

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            })
        }

        const token = generateToken(user)

        res.json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                company: user.company,
            },
        })
    } catch (error) {
        next(error)
    }
}

exports.getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).populate("company")

        res.json({
            success: true,
            data: user,
        })
    } catch (error) {
        next(error)
    }
}