const express = require("express");
const router = express.Router();
const db = require("../db");

// Get unsynced data
router.get("/", (req, res) => {
  db.all(
    "SELECT * FROM sync_queue WHERE synced = 0",
    [],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows);
    }
  );
});

// Mark as synced
router.post("/done/:id", (req, res) => {
  db.run(
    "UPDATE sync_queue SET synced = 1 WHERE id = ?",
    [req.params.id],
    () => res.json({ success: true })
  );
});

module.exports = router;
