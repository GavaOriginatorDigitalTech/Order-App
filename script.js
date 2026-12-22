const cart = [];
const byId = id => document.getElementById(id);
const cartItems = byId("cart-items");
const checkoutButton = byId("checkout-button");
const feedback = byId("checkout-feedback");

function getItemCount() {
  return cart.reduce((total, item) => total + item.qty, 0);
}

function renderCart() {
  const count = getItemCount();
  byId("cart-count").textContent = count;
  byId("mobile-cart-count").textContent = count;
  byId("order-count").textContent = count + (count === 1 ? " item" : " items");
  byId("cart-total").textContent = cart.length ? "To be confirmed" : "Price to confirm";
  byId("total-note").textContent = cart.length
    ? "No menu prices have been confirmed. Please check the final amount with the business."
    : "Your order summary will appear here.";
  checkoutButton.disabled = cart.length === 0;
  byId("mobile-order-bar").hidden = count === 0;

  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">Nothing in here yet. Go find your favourite.</p>';
    return;
  }

  cartItems.replaceChildren();
  cart.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "cart-row";

    const info = document.createElement("div");
    const name = document.createElement("span");
    name.className = "cart-item-name";
    name.textContent = item.name;
    const price = document.createElement("span");
    price.className = "cart-item-price";
    price.textContent = "Price to be confirmed";
    info.append(name, price);

    const controls = document.createElement("div");
    controls.className = "cart-controls";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.className = "qty-button";
    minus.dataset.action = "decrease";
    minus.dataset.index = index;
    minus.setAttribute("aria-label", "Remove one " + item.name);
    minus.textContent = "−";

    const quantity = document.createElement("span");
    quantity.className = "qty-value";
    quantity.textContent = item.qty;

    const plus = document.createElement("button");
    plus.type = "button";
    plus.className = "qty-button";
    plus.dataset.action = "increase";
    plus.dataset.index = index;
    plus.setAttribute("aria-label", "Add one " + item.name);
    plus.textContent = "+";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-item";
    remove.dataset.action = "remove";
    remove.dataset.index = index;
    remove.setAttribute("aria-label", "Remove " + item.name + " from order");
    remove.textContent = "×";

    controls.append(minus, quantity, plus, remove);
    row.append(info, controls);
    cartItems.append(row);
  });
}

document.querySelectorAll(".add-button").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.name;
    const existing = cart.find(item => item.name === name);
    if (existing) existing.qty += 1;
    else cart.push({ name, qty: 1 });

    renderCart();
    button.classList.add("added");
    button.innerHTML = 'Added <span aria-hidden="true">✓</span>';
    feedback.textContent = name + " added to your order.";
    window.setTimeout(() => {
      button.classList.remove("added");
      button.innerHTML = 'Add to order <span aria-hidden="true">+</span>';
    }, 1000);
  });
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const index = Number(button.dataset.index);
  const item = cart[index];
  if (!item) return;

  if (button.dataset.action === "increase") item.qty += 1;
  if (button.dataset.action === "decrease") item.qty -= 1;
  if (button.dataset.action === "remove" || item.qty <= 0) cart.splice(index, 1);

  renderCart();
  feedback.textContent = "Your order summary has been updated.";
});

function makeOrderSummary() {
  const lines = [
    "KasiPlate order summary",
    "----------------------",
    ...cart.map(item => item.name + " x " + item.qty + " — price to be confirmed"),
    "",
    "Please confirm prices, availability and collection or delivery details.",
    "This is an order request summary, not a confirmed order or payment."
  ];
  return lines.join("\n");
}

async function copyOrderSummary() {
  if (!cart.length) return;
  const summary = makeOrderSummary();

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(summary);
    } else {
      const field = document.createElement("textarea");
      field.value = summary;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.append(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      if (!copied) throw new Error("Copy was not available");
    }
    feedback.textContent = "Order summary copied. You can paste it into a message to the business.";
  } catch (error) {
    feedback.textContent = "Copy was not available on this browser. Please select and copy your order details manually.";
  }
}

checkoutButton.addEventListener("click", copyOrderSummary);

const searchInput = byId("menu-search");
const menuCards = [...document.querySelectorAll(".food-card")];
const menuSections = [...document.querySelectorAll(".menu-category")];
const noResults = byId("no-results");

const clearSearchButton = byId("clear-search");
const searchStatus = byId("search-status");

function filterMenu() {
  const term = searchInput.value.trim().toLowerCase();
  let visibleTotal = 0;

  menuSections.forEach(section => {
    const cards = [...section.querySelectorAll(".food-card")];
    let sectionVisible = 0;
    cards.forEach(card => {
      const visible = card.textContent.toLowerCase().includes(term);
      card.hidden = !visible;
      if (visible) sectionVisible += 1;
    });
    section.hidden = sectionVisible === 0;
    visibleTotal += sectionVisible;
  });

  noResults.hidden = visibleTotal !== 0 || term.length === 0;
  clearSearchButton.hidden = term.length === 0;
  searchStatus.textContent = term
    ? visibleTotal + (visibleTotal === 1 ? " menu item found." : " menu items found.")
    : "";
}

searchInput.addEventListener("input", filterMenu);
clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  filterMenu();
  searchInput.focus();
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    filterMenu();
  }
});

document.querySelectorAll(".menu-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".menu-tab").forEach(link => link.classList.remove("active"));
    tab.classList.add("active");
  });
});

renderCart();
