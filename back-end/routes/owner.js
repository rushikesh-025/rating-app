const express = require("express");
const auth = require("../middleware/auth");
const Store = require("../models/Store");
const Rating = require("../models/Rating");
const User = require("../models/User");

const router = express.Router();

// Middleware: only store_owner can access
router.use(auth("store_owner"));

// GET /owner/:id/ratings - fetch ratings for store owned by the store_owner
router.get("/:id/ratings", async (req, res) => {
  const ownerId = req.params.id;

  try {
    // Find the store of this owner
    const store = await Store.findOne({
      where: { ownerId },
      include: [
        {
          model: Rating,
          include: [{ model: User, attributes: ["id", "name"] }],
        },
      ],
    });

    if (!store) return res.status(404).json({ message: "Store not found" });

    // Format ratings
    const ratingsData = store.Ratings.map((r) => ({
      userId: r.User.id,
      userName: r.User.name,
      rating: r.rating,
    }));

    // Calculate average rating
    const avgRating =
      ratingsData.length > 0
        ? (
            ratingsData.reduce((sum, r) => sum + r.rating, 0) /
            ratingsData.length
          ).toFixed(2)
        : 0;

    res.json({ avgRating, ratings: ratingsData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
