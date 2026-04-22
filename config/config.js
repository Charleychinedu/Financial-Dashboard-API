const dotenv = require("dotenv")
dotenv.config()

const config = {
    development: {
        port: process.env.DB_PORT,
        host: process.env.DB_HOST,
        database: process.env.DB_NAME,
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        dialect: "postgres"
    },
    jwtSecretKey: process.env.JWT_SECRET_KEY
}

module.exports = config