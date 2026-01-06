const express = require("express");
const router = express.Router();
const db = require("../db");


router.get("/", (req, res) => {
  db.all(
    `SELECT * FROM sales ORDER BY created_at DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});


router.post("/", (req, res) => {
  const { items, total } = req.body;

  db.serialize(() => {
    db.run("BEGIN TRANSACTION");

    const checkStock = items.map(item => {
      return new Promise((resolve, reject) => {
        db.get(
          "SELECT stock FROM products WHERE id = ?",
          [item.product_id],
          (err, row) => {
            if (err) return reject(err);
            if (!row || row.stock < item.quantity) {
              return reject(
                new Error(`Insufficient stock for product ${item.product_id}`)
              );
            }
            resolve();
          }
        );
      });
    });

    Promise.all(checkStock)
      .then(() => {
        db.run(
          "INSERT INTO sales (total) VALUES (?)",
          [total],
          function (err) {
            if (err) {
              db.run("ROLLBACK");
              return res.status(500).json(err);
            }

            const saleId = this.lastID;

            const stmt = db.prepare(`
              INSERT INTO sale_items (sale_id, product_id, quantity, price)
              VALUES (?, ?, ?, ?)
            `);

            items.forEach(item => {
              stmt.run(
                saleId,
                item.product_id,
                item.quantity,
                item.price
              );

              db.run(
                "UPDATE products SET stock = stock - ? WHERE id = ?",
                [item.quantity, item.product_id]
              );
            });

            stmt.finalize();

            // ✅ ADD TO SYNC QUEUE (NOW saleId EXISTS)
            db.run(
              "INSERT INTO sync_queue (type, payload) VALUES (?, ?)",
              [
                "SALE",
                JSON.stringify({
                  saleId,
                  total,
                  items
                })
              ],
              err => {
                if (err) {
                  db.run("ROLLBACK");
                  return res.status(500).json(err);
                }

                db.run("COMMIT");
                res.json({ saleId });
              }
            );
          }
        );
      })
      .catch(err => {
        db.run("ROLLBACK");
        res.status(400).json({ error: err.message });
      });
  });
});

module.exports = router;
