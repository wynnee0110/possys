const express = require("express");
const cors = require("cors");

const app = express();
const db = require("./db");

app.use(cors());
app.use(express.json());
app.use("/sync", require("./routes/sync"));


// Test route
app.get("/", (req, res) => {
  res.send("POS Backend Running");
});

// Routes
app.use("/products", require("./routes/products"));
app.use("/sales", require("./routes/sales"));

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`POS backend running on http://localhost:${PORT}`);


  fetch("http://localhost:5000/sales", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    total: 150,
    items: [
      { product_id: 1, quantity: 2, price: 50 },
      { product_id: 2, quantity: 1, price: 50 }
    ]
  })
});

});
