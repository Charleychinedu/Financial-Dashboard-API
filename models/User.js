const sequelize = require("../db")
const { DataTypes } = require("sequelize")

const User = sequelize.define("User", {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    }
},
    {
        timestamps: true
    })

User.associate = (models) => {
    User.hasMany(models.Account)
}
User.associate = (models) =>{
    User.hasMany(models.Transaction)
}
module.exports = User