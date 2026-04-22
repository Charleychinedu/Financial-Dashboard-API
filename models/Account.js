const sequelize = require("../db")
const { DataTypes } = require("sequelize")
const User = require ("./User")


const Account = sequelize.define("Accounts", {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false
    },
    balance: {
        type: DataTypes.DECIMAL,
        allowNull: false,
    },
    UserId: {
        type: DataTypes.UUID,
        references: {
            model: User,
            key: "id"
        }
    },
    
},
    {
        timestamps: true
    })

Account.belongsTo(User)

Account.associate = (models) => {
    Account.hasMany(models.Transaction)
}

module.exports = Account

