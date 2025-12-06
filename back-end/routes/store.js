const express = require("express");
const auth = require("../middleware/auth"); // Auth middleware
const Store = require("../models/Store");
const Rating = require("../models/Rating");
const User = require("../models/User");

const router = express.Router();

// ----- GET /stores -----
// List all stores with average rating
router.get("/", auth("user"), async (req, res) => {
  try {
    const stores = await Store.findAll({
      include: [{ model: Rating, attributes: ["rating"] }],
    });

    const result = stores.map((store) => {
      const ratings = store.Ratings.map((r) => r.rating);
      const avgRating = ratings.length
        ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2)
        : 0;

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        avgRating: parseFloat(avgRating),
      };
    });

    res.json(result);
  } catch (err) {
    console.error("Error fetching stores:", err);
    res.status(500).json({ message: "Failed to fetch stores" });
  }
});

// ----- POST /stores/:id/rate -----
// Submit or update rating
router.post("/:id/rate", auth("user"), async (req, res) => {
  const { id } = req.params; // store ID
  const { rating } = req.body; // rating value
  const userId = req.user.id; // logged-in user

  try {
    // Check if rating already exists
    const existing = await Rating.findOne({ where: { storeId: id, userId } });

    if (existing) {
      existing.rating = rating;
      await existing.save();
      return res.json({ message: "Rating updated" });
    }

    // Create new rating
    await Rating.create({ storeId: id, userId, rating });
    res.json({ message: "Rating submitted" });
  } catch (err) {
    console.error("Error submitting rating:", err);
    res.status(500).json({ message: "Failed to submit rating" });
  }
});

module.exports = router;
