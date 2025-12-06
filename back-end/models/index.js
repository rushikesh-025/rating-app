const Sequelize = require("sequelize");
const sequelize = new Sequelize("rating_app", "root", "your_password", {
  host: "localhost",
  dialect: "mysql",
});

const User = require("./User")(sequelize, Sequelize.DataTypes);
const Store = require("./Store")(sequelize, Sequelize.DataTypes);
const Rating = require("./Rating")(sequelize, Sequelize.DataTypes);

// Associations
Store.hasMany(Rating, { foreignKey: "storeId" });
Rating.belongsTo(Store, { foreignKey: "storeId" });
Rating.belongsTo(User, { foreignKey: "userId" });

// Export
module.exports = {
  sequelize,
  Sequelize,
  User,
  Store,
  Rating,
};
