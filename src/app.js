const express = require("express")
const dotenv = require("dotenv")
const cors = require("cors")
const app = express()
const userRoutes = require("../routes/v1/userRoutes")
const accountRoutes = require ("../routes/v1/accountRoutes")
const transactionRoutes = require("../routes/v1/transactionRoute")

dotenv.config()

const corsOption = {
    origin: "https://financial-dashboard-api.com",
    method: ["GET", "POST", "PUT", "DELETE"]
}

// Middleware
app.use(express.json())
app.use(cors(corsOption))

app.use("/v1/users", userRoutes)
app.use("/v1/transaction", transactionRoutes)
app.use("/v1/accounts", accountRoutes)

module.exports = app