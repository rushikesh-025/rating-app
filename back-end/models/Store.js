module.exports = (sequelize, DataTypes) => {
  const Store = sequelize.define("Store", {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    address: { type: DataTypes.STRING, allowNull: false },
    ownerId: { type: DataTypes.INTEGER },
  });

  Store.associate = (models) => {
    Store.hasMany(models.Rating, { foreignKey: "storeId" });
  };

  return Store;
};
