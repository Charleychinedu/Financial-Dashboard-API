const express = require ("express")
const {createAccountHandler, getAccountbyIdHandler, getAllAccountsHandler, updateAccountbyIdhandler, deleteAccountHandler} = require ("../../controllers/v1/accountController")
const {validateToken} = require ("../../middleware/auth")

const router = express.Router()

router.post("", validateToken, createAccountHandler)
router.get("/all", validateToken, getAllAccountsHandler)
router.get("/:id", validateToken, getAccountbyIdHandler)
router.put("/:id", validateToken, updateAccountbyIdhandler)
router.delete("/:id", validateToken, deleteAccountHandler)


module.exports = router