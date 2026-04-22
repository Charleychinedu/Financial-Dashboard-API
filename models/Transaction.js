const { DataTypes } = require("sequelize")
const sequelize = require("../db")
const User = require("../models/User")
const Account = require("../models/Account")

const Transaction = sequelize.define("Transactions", {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },

    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },

    type: {
        type: DataTypes.STRING,
        allowNull: false
    },
    category: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.STRING,
        allowNull: false
    },
    UserId: {
        type: DataTypes.UUID,
        references: {
            model: User,
           key: "id"
        }
    },
    accountId: {
        type: DataTypes.UUID,
        references: {
            model: Account,
            key: "id"
        }
    }
},
    {
        timestamps: true
    })

Transaction.belongsTo(User, {
    foreignKey: 'UserId'
})
Transaction.belongsTo(Account, {
    foreignKey: 'accountId'
})


module.exports = Transaction