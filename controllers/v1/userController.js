const User = require("../../models/User")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const config = require("../../config/config")
const validator = require("validator")

// @desc POST Create a User
// @route /v1/users
// @access Public
const createUserHandler = async (req, res) => {
    try {
        let { name, email, password } = req.body
        name = typeof name === "string" ? name.trim() : ""
        email = typeof email === "string" ? email.trim().toLowerCase() : ""
        if (!name) {
            return res.status(400).json({ message: "Name cannot be empty" })
        }
        if (name.length > 100) {
            return res.status(400).json({ message: "Name is too long" })
        }

        
        if (!email || !validator.isEmail(email)){
            return res.status(400).json({ message: "Invalid email format" })
        }
        let hashedPassword
        if (password !== undefined) {
            if (typeof password !== "string") {
                return res.status(400).json({ message: "Password must be a string" })
            }
            if (password.length < 8) {
                return res.status(400).json({ message: "Password must be at least 8 charcaters long" })
            }
            hashedPassword = await bcrypt.hash(password, 10)
        }
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        })
        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}


// @desc POST Login a User
// @route /v1/users/login
// @access Public
const loginUserHandler = async (req, res) => {
    try {
        let { email, password } = req.body
        let normalizedEmail
        if (email !== undefined) {
            if (typeof email !== "string" || !validator.isEmail(email.trim())) {
                return res.status(400).json({ message: "Email must be a string" })
            }
            normalizedEmail = email.trim().toLowerCase()
        }
        if (password !== undefined) {
            if (typeof password !== "string") {
                return res.status(400).json({ message: "Password must be a string" })
            }
            if (password.length < 8) {
                return res.status(400).json({ message: "Password must be at least 8 characters long" })
            }
        }

        const user = await User.findOne({
            where: {
                email: normalizedEmail
            }
        })
        if (!user) {
            return res.status(401).json({ message: "User not found" })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Password invalid" })
        }

        const payload = {
            id: user.id,
            email: user.email
        }

        const token = jwt.sign(payload, config.jwtSecretKey, { expiresIn: "7d" })
        if (!token) {
            return res.status(401).json({ message: "Login failed" })
        }
        res.status(200).json({ token })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// @desc GET a User
// @route /v1/users/:id
// @access Private

const getUserHandler = async (req, res) => {
    try {
        const userId = req.user.id
        if (!userId) {
            return res.status(404).json({ message: "You must be logged in to access this data" })
        }
        const user = await User.findByPk(userId)
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }
        res.status(200).json({
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        })

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// @desc PUT Update a User
// @route /v1/users/update
// @access Private
const updateUserHandler = async (req, res) => {
    try {
        const user = req.user
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" })
        }
        let { name, email, password } = req.body
        name = typeof name === "string" ? name.trim() : ""
        email = typeof email === "string" ? email.trim().toLowerCase() : ""

        // Allow only self or admin
        // if (req.user.role !== "admin") {
        //     return res.status(401).json({ message: "Unauthorized" })
        // }
        if (!name) {
            return res.status(400).json({ message: "Name must be a valid string" })
        }
        if (name.length > 100) {
            return res.status(400).json({ message: "Name is too long" })
        }
        if (!email || !validator.isEmail(email)) {
            return res.status(400).json({ message: "Invalid email format" })
        }
        const existingUser = await User.findOne({
            where: {
                email: user.email
            }
        })
        if (existingUser && existingUser.id !== user.id) {
            return res.status(400).json({ message: "Email already in use" })
        }
        if (password !== undefined) {
            if (typeof password !== "string") {
                return res.status(400).json({ message: "Password must be a string" })
            }
            if (password < 8) {
                return res.status(400).json({ message: "Password must be at least 8 characters long" })
            }
            const matchedPassword = await bcrypt.compare(password, user.password)
            if (!matchedPassword) {
                return res.status(400).json({ message: "Password incorrect" })
            }
            user.password = await bcrypt.hash(password, 10)
        }

        if (name !== undefined) {
            user.name = name.trim()
        }
        if (email !== undefined) {
            user.email = email.trim().toLowerCase()
        }
        await user.save()
        res.status(200).json({
            id: user.id,
            name: user.name,
            email: user.email
        })
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

// @desc DELETE a user by Id
// @route /v1/users/:id
// @access Private

const deleteUserHandler = async (req, res) => {
    try {
        const userId = req.user.id
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" })
        }
        const user = await User.findByPk(userId)
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }
        await user.destroy()
        return res.status(200).json({ message: "User deleted successfully" })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

module.exports = { createUserHandler, loginUserHandler, getUserHandler, updateUserHandler, deleteUserHandler }

