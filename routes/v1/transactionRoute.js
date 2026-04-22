const express = require ("express")
const {validateToken} = require ("../../middleware/auth")
const { createTransactionHandler, getAllTransactionsHandler, updateTransactionHandler } = require("../../controllers/v1/transactionController")

const router = express.Router()

router.post("/", validateToken, createTransactionHandler)
router.get("/:accountId", validateToken, getAllTransactionsHandler)
router.put("/:id", validateToken, updateTransactionHandler)


module.exports = router