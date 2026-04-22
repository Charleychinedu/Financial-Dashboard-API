const express = require("express")
const { createUserHandler, loginUserHandler, getUserHandler, updateUserHandler, deleteUserHandler } = require("../../controllers/v1/userController")
const { validateToken } = require("../../middleware/auth")

const router = express.Router()

router.post("/", createUserHandler)
router.post("/login", loginUserHandler)
router.get("/me", validateToken, getUserHandler)
router.put("/update", validateToken, updateUserHandler),
router.delete("/delete", validateToken, deleteUserHandler)

module.exports = router