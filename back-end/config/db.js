const { Sequelize } = require("sequelize");

const sequelize = new Sequelize("rating_app", "root", "root123", {
  host: "localhost",
  dialect: "mysql",
  port: 3306 // default workbench port
});

module.exports = sequelize;
