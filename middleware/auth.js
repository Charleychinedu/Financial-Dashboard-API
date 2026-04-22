const User = require("../models/User")
const jwt = require("jsonwebtoken")
const config = require("../config/config")


const validateToken = async (req, res, next) => {
    try {
        if (!req.headers) {
            return res.status(401).json({ message: "Authorization headers are required" })
        }
        const token = req.headers.authorization.split(" ")[1]
        if (!token || token === "") {
            return res.status(401).json({ message: "You must be logged in to access this route" })
        }
        const payload = jwt.verify(token, config.jwtSecretKey)
        if (!payload) {
            return res.status(401).json({ message: "Authorization failed" })
        }

        const user = await User.findByPk(payload.id)
        if (!user) {
            return res.status(401).json({ message: "Error fetching user" })
        }
        req.user = user
        next()
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

module.exports = { validateToken }