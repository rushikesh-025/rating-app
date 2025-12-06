module.exports = (sequelize, DataTypes) => {
  const Rating = sequelize.define("Rating", {
    rating: { type: DataTypes.INTEGER, allowNull: false },
  });

  Rating.associate = (models) => {
    Rating.belongsTo(models.User, { foreignKey: "userId" });
    Rating.belongsTo(models.Store, { foreignKey: "storeId" });
  };

  return Rating;
};
