const Account = require("../../models/Account")
const User = require("../../models/User")

// @desc POST Create an account 
// @route /v1/accounts
// @access Private
const createAccountHandler = async (req, res) => {
    try {
        let { name, type, balance } = req.body
        const UserId = req.user.id
        if (!UserId) {
            return res.status(401).json({
                message: "Unauthorized"
            })
        }

        name = typeof name === "string" ? name.trim() : ""
        type = typeof type === "string" ? type.trim().toLowerCase() : ""
        const parsedBalance = Number(balance)

        if (!name) {
            return res.status(400).json({
                message: "Account name is required"
            })
        }
        const allowedTypes = ["wallet", "bank accounts", "savings"]
        if (!allowedTypes.includes(type)) {
            return res.status(400).json({
                message: "Account type is required"
            })
        }
        if (!Number.isFinite(parsedBalance) || parsedBalance < 0) {
            return res.status(400).json({ message: "Valid Balance is required" })
        }

        const existingAccount = await Account.findOne({
            where: {
                name,
                UserId
            }
        })
        if (existingAccount && existingAccount.id !== UserId) {
            return res.status(409).json({ message: "Account already exists" })
        }
        const account = await Account.create({
            name,
            type,
            balance: parsedBalance,
            UserId
        })
        return res.status(201).json({
            message: "Account created successfully",
            data: account
        })

    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

// @desc GET an account by ID
// @route /v1/accounts/:id
// @access Private
const getAccountbyIdHandler = async (req, res) => {
    try {
        const UserId = req.user.id
        const { id } = req.params
        if (!id) {
            return res.status(400).json({
                message: "Account id is required"
            })
        }
        const account = await Account.findOne({
            where: {
                id,
                UserId
            }
        })
        if (!account) {
            return res.status(404).json({ message: "Account not found" })
        }
        return res.status(200).json(account)

    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

// @desc GET All Accounts
// @route /v1/accounts/all
// @access Private
const getAllAccountsHandler = async (req, res) => {
    try {
        const UserId = req.user.id
        if (!UserId) {
            return res.status(401).json({ message: "Unauthorized" })
        }
        const accounts = await Account.findAll({
            where: {
                UserId
            }
        })
        return res.status(200).json(accounts)
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

// @desc PUT Update an account by ID
// @route /v1/accounts/:id
// @access Private
const updateAccountbyIdhandler = async (req, res) => {
    try {
        const user = req.user
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" })
        }
        const { id } = req.params

        let { name, type, password } = req.body
        name = typeof name === "string" ? name.trim() : ""
        type = typeof type === "string" ? name.trim().toLowerCase() : ""

        if (!name) {
            return res.status(400).json({ message: "Name must be valid" })
        }

        const allowedTypes = ["wallet", "bank account", "savings"]
        if (!allowedTypes.includes(type)) {
            return res.status(400).json({ message: "Account Type is required" })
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

        const existingAccount = await Account.findAll({
            where: {
                id
            }
        })
        if (existingAccount) {
            return res.status(409).json({ message: "Account already exists" })
        }

        if (name !== undefined) {
            user.name = name
        }
        if (type !== undefined) {
            user.type = type
        }
        if (password !== undefined) {
            user.password = password
        }
        await user.save()
        return res.status(200).json({ message: "Account updated successfully", data: user })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

const deleteAccountHandler = async (req, res) => {
    try {
        const user = req.user
        const { id } = req.params

        const account = await Account.findOne({
            where: {
                id,
                UserId: user.id
            }
        })

        if (!account) {
            return res.status(404).json({ message: "User not found" })
        }
        await account.destroy()
        return res.status(200).json({ message: "Account deleted successfully" })

    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}
module.exports = {
    createAccountHandler,
    getAccountbyIdHandler,
    getAllAccountsHandler,
    updateAccountbyIdhandler,
    deleteAccountHandler
}