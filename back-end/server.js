// ------------------- IMPORTS -------------------
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Sequelize, DataTypes } = require("sequelize");

// ------------------- EXPRESS APP -------------------
const app = express();
app.use(cors());
app.use(bodyParser.json());

// ------------------- DATABASE -------------------
const sequelize = new Sequelize("rating_app", "root", "root123", {
  host: "localhost",
  dialect: "mysql",
});

// Test DB connection
sequelize.authenticate()
  .then(() => console.log("Database connected"))
  .catch((err) => console.error("DB connection error:", err));

// ------------------- MODELS -------------------
const User = sequelize.define("User", {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, allowNull: false, defaultValue: "user" },
});

const Store = sequelize.define("Store", {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  address: { type: DataTypes.STRING, allowNull: false },
  ownerId: { type: DataTypes.INTEGER, allowNull: true },
});

const Rating = sequelize.define("Rating", {
  rating: { type: DataTypes.INTEGER, allowNull: false },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  storeId: { type: DataTypes.INTEGER, allowNull: false },
});

// ------------------- ASSOCIATIONS -------------------
User.hasMany(Rating, { foreignKey: "userId" });
Rating.belongsTo(User, { foreignKey: "userId" });

Store.hasMany(Rating, { foreignKey: "storeId" });
Rating.belongsTo(Store, { foreignKey: "storeId" });

// ------------------- AUTH MIDDLEWARE -------------------
const auth = (role) => (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, "secret123");
    if (role && decoded.role !== role) return res.status(403).json({ message: "Forbidden" });
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// ------------------- AUTH ROUTES -------------------
app.post("/auth/signup", async (req, res) => {
  const { name, email, password, address } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, address, role: "user" });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Wrong password" });

    const token = jwt.sign({ id: user.id, role: user.role }, "secret123", { expiresIn: "1d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put("/auth/change-password", auth(), async (req, res) => {
  const { userId, oldPassword, newPassword } = req.body;
  try {
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) return res.status(400).json({ message: "Old password is incorrect" });

    const hash = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hash });
    res.json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ------------------- ADMIN ROUTES -------------------
app.use("/admin", auth("admin"));

app.get("/admin/stats", async (req, res) => {
  try {
    const users = await User.count();
    const stores = await Store.count();
    const ratings = await Rating.count();
    res.json({ users, stores, ratings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/admin/users", async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ["id", "name", "email", "address", "role"] });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/admin/users", async (req, res) => {
  const { name, email, password, address, role } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, address, role });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get("/admin/stores", async (req, res) => {
  try {
    const stores = await Store.findAll({ include: [{ model: Rating, attributes: ["rating"] }] });
    const result = stores.map((store) => {
      const ratings = store.Ratings.map((r) => r.rating);
      const avgRating = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2) : 0;
      return { id: store.id, name: store.name, email: store.email, address: store.address, rating: avgRating };
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/admin/stores", async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  try {
    const store = await Store.create({ name, email, address, ownerId: ownerId || null });
    res.json(store);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete("/admin/stores/:id", async (req, res) => {
  try {
    await Store.destroy({ where: { id: req.params.id } });
    res.json({ message: "Store deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put("/admin/stores/:id", async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  try {
    const store = await Store.findByPk(req.params.id);
    if (!store) return res.status(404).json({ message: "Store not found" });
    await store.update({ name, email, address, ownerId });
    res.json(store);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ------------------- USER STORE ROUTES -------------------
app.get("/stores", auth("user"), async (req, res) => {
  try {
    const stores = await Store.findAll({ include: [{ model: Rating, attributes: ["rating"] }] });
    const result = stores.map((store) => {
      const ratings = store.Ratings.map((r) => r.rating);
      const avgRating = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2) : 0;
      return { id: store.id, name: store.name, address: store.address, avgRating };
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/stores/:id/rate", auth("user"), async (req, res) => {
  const { id } = req.params;
  const { rating } = req.body;
  const userId = req.user.id;

  try {
    let existing = await Rating.findOne({ where: { storeId: id, userId } });
    if (existing) {
      existing.rating = rating;
      await existing.save();
      return res.json({ message: "Rating updated" });
    }
    await Rating.create({ storeId: id, userId, rating });
    res.json({ message: "Rating submitted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ------------------- STORE OWNER ROUTES -------------------
app.use("/owner", auth("store_owner"));

app.get("/owner/:id/ratings", async (req, res) => {
  const ownerId = req.params.id;
  try {
    const store = await Store.findOne({
      where: { ownerId },
      include: [{ model: Rating, include: [{ model: User, attributes: ["name"] }] }],
    });
    if (!store) return res.status(404).json({ message: "Store not found" });

    const ratingsData = store.Ratings.map((r) => ({
      userId: r.userId,
      userName: r.User.name,
      rating: r.rating,
    }));

    const avgRating =
      ratingsData.length > 0
        ? (ratingsData.reduce((a, b) => a + b.rating, 0) / ratingsData.length).toFixed(2)
        : 0;

    res.json({ avgRating, ratings: ratingsData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ------------------- START SERVER -------------------
sequelize.sync({ alter: true }).then(async () => {
  console.log("All models synced!");

  // Create initial admin if not exists
  const adminEmail = "admin@example.com";
  const existingAdmin = await User.findOne({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("Admin@123", 10);
    await User.create({
      name: "System Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
      address: "Admin Address",
    });
    console.log("Initial admin created!");
  }

  app.listen(5000, () => console.log("Backend server running on port 5000"));
});
// ...existing code...

app.get("/stores/:id/user-rating", auth("user"), async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const rating = await Rating.findOne({ where: { storeId: id, userId } });
    res.json({ rating: rating ? rating.rating : null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});