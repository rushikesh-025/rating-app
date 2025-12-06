const express = require("express");
const { Op } = require("sequelize");
const auth = require("../middleware/auth");
const User = require("../models/User");
const Store = require("../models/Store");
const Rating = require("../models/Rating");

const router = express.Router();

// Middleware: Only admin can access
router.use(auth("admin"));

// GET /admin/stats
router.get("/stats", async (req, res) => {
  try {
    const users = await User.count();
    const stores = await Store.count();
    const ratings = await Rating.count();
    res.json({ users, stores, ratings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /admin/users
router.get("/users", async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ["id", "name", "email", "address", "role"] });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /admin/stores
router.get("/stores", async (req, res) => {
  try {
    const stores = await Store.findAll({
      include: [{ model: Rating, attributes: ["rating"] }],
    });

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

module.exports = router;
