const express = require("express");
const router = express.Router();
const pool = require("../database");

router.get("/:id", async (req, res) => {
  const userId = req.params.id;

  try {
    const [rows] = await pool.execute(
      "SELECT id, name, email FROM registration WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
