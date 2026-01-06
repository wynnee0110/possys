const API = "http://localhost:5000";
let products = [];
let cart = [];

// Load products
fetch(`${API}/products`)
  .then(res => res.json())
  .then(data => {
    products = data;
    renderProducts();
  });

// Render products
function renderProducts() {
  const list = document.getElementById("product-list");
  list.innerHTML = "";

  products.forEach(p => {
    const li = document.createElement("li");
    li.textContent = `${p.name} - ₱${p.price} (${p.stock})`;
    li.onclick = () => addToCart(p);
    list.appendChild(li);
  });
}

// Add to cart
function addToCart(product) {
  const item = cart.find(i => i.product_id === product.id);

  if (item) {
    item.quantity++;
  } else {
    cart.push({
      product_id: product.id,
      name: product.name,
      quantity: 1,
      price: product.price
    });
  }

  renderCart();
}

// Render cart
function renderCart() {
  const list = document.getElementById("cart-list");
  const totalEl = document.getElementById("total");
  list.innerHTML = "";

  let total = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;
    const li = document.createElement("li");
    li.textContent = `${item.name} x${item.quantity}`;
    list.appendChild(li);
  });

  totalEl.textContent = total;
}

// Checkout
document.getElementById("checkout").onclick = () => {
  if (cart.length === 0) return alert("Cart empty");

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  fetch(`${API}/sales`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: cart, total })
  })
    .then(res => res.json())
    .then(() => {
      alert("Sale complete");
      cart = [];
      renderCart();
      location.reload(); // reload stock
    })
    .catch(() => alert("Offline or error"));
};

// Online / Offline indicator
window.addEventListener("offline", () => {
  document.getElementById("status").textContent = "🔴 OFFLINE";
});
window.addEventListener("online", () => {
  document.getElementById("status").textContent = "🟢 ONLINE";
});
