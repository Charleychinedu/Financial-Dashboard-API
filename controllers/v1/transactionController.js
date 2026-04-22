const Transaction = require("../../models/Transaction")
const Account = require("../../models/Account")


// @desc POST Create a Transaction
// @route /v1/transaction
// @access Private
const createTransactionHandler = async (req, res) => {
    try {
        let { type, amount, category, description, accountId } = req.body
        const UserId = req.user.id
        if (!UserId) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        type = typeof type === "string" ? type.trim() : ""
        category = typeof category === "string" ? category.trim() : ""
        description = typeof description === "string" ? description.trim() : ""
        accountId = typeof accountId === "string" ? accountId.trim() : ""
        const parsedAmount = Number(amount)


        let allowedTypes = ["income", "expense", 'transfer']
        if (!allowedTypes.includes(type)) {
            return res.status(400).json({ message: "Invalid transaction type" })
        }
        if (!category) {
            return res.status(400).json({ message: "Category is required" })
        }
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            return res.status(400).json({ message: "Amount must be a positive number" })
        }
        if (!description) {
            return res.status(400).json({ message: "Description is required" })
        }
        if (!accountId) {
            return res.status(400).json({ message: "Account Id is required" })
        }


        const account = await Account.findOne({
            where: {
                id: accountId
            }
        })
        if (!account) {
            return res.status(404).json({ message: "Account not found" })
        }

        const transaction = await Transaction.create({
            type,
            amount: parsedAmount,
            category,
            description,
            UserId,
            accountId
        })

        res.status(200).json(transaction)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
// @desc GET All Transactions for an Account
// @route /v1/transaction/:id
// @access Private
const getAllTransactionsHandler = async (req, res) => {
    try {
        const user = req.user
        const { accountId } = req.params
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" })
        }
        if (!accountId) {
            return res.status(400).json({ message: "accountId is required" });
        }
        const account = await Account.findOne({
            where: {
                id: accountId,
                UserId: user.id
            }
        })
        if (!account) {
            return res.status(404).json({ message: "Account not found" })
        }

        const transactions = await Transaction.findAll({
            where: {
                accountId
            },
            include: [{
                model: Account,
                attributes: ["id", "name"]
            }]
        })
        return res.status(200).json(transactions)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

const updateTransactionHandler = async (req, res) => {
    try {
        const user = req.user
        const { id } = req.params
        let { type, amount, category, description } = req.body
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" })
        }
        const parsedAmount = Number(amount)
        type = typeof type === "string" ? type.trim() : ""
        category = typeof category === "string" ? category.trim() : ""
        description = typeof description === "string" ? description.trim() : ""

        if (!type) {
            return res.status(400).json({ message: "Type is required" })
        }
        if (!category) {
            return res.status(400).json({ message: "Category is required" })
        }
        if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
            return res.status(400).json({ message: "Amount must be a positive number" })
        }
        if (!description) {
            return res.status(400).json({ message: "Description is required" })
        }

        const transaction = await Transaction.findOne({
            where: {
                id
            }
        })
        if (!transaction) {
            return res.status(404).json({ message: "Transaction not found" })
        }
        if (transaction.UserId !== user.id) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        if (type !== undefined) {
            transaction.type = type
        }
        if (amount !== undefined) {
            transaction.amount = parsedAmount
        }
        if (category !== undefined) {
            transaction.category = category
        }
        if (description !== undefined) {
            transaction.description = description
        }

        await transaction.save()
        return res.status(200).json({ message: "Transaction updated successfully", data: transaction })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

module.exports = {
    createTransactionHandler,
    getAllTransactionsHandler,
    updateTransactionHandler
}