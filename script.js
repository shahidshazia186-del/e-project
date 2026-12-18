const collections = {
  luxury: {
    title: "Luxury Collection",
    image: "images/collections/luxury.jpg",
    brands: ["Rolex", "Omega", "Cartier", "Tag Heuer"]
  },
  vintage: {
    title: "Vintage Collection",
    image: "images/collections/vintage.jpg",
    brands: ["Seiko", "Tissot", "Longines", "Rado"]
  },
  smart: {
    title: "Smart & Sports Collection",
    image: "images/collections/smart.jpg",
    brands: ["Casio", "Garmin", "Apple Watch", "Fossil"]
  }
};

let allProducts = [];
let cart = [];
let selectedProduct = null;

const $ = id => document.getElementById(id);

function slug(text) {
  return text.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and");
}

function createProduct(collectionKey, brand, number) {
  const n = String(number).padStart(2, "0");
  return {
    id: `${collectionKey}-${slug(brand)}-${n}`,
    collection: collections[collectionKey].title,
    brand,
    name: `${brand} Watch ${number}`,
    model: `${slug(brand).toUpperCase()}-${n}`,
    price: 0, // Yahan product ki price number mein likhein, misaal: 250
    image: `images/${collectionKey}/${slug(brand)}-${n}.jpg`,
    description: "Add this watch's description here.",
    movement: "Add movement details",
    material: "Add material details"
  };
}

Object.entries(collections).forEach(([key, collection]) => {
  collection.brands.forEach(brand => {
    for (let number = 1; number <= 15; number++) {
      allProducts.push(createProduct(key, brand, number));
    }
  });
});

function priceText(product) {
  return product.price > 0
    ? `USD ${product.price.toLocaleString()}`
    : "Price to be added";
}

function makeProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const photoButton = document.createElement("button");
  photoButton.type = "button";
  photoButton.className = "product-photo-button";
  photoButton.setAttribute("aria-label", `View ${product.name}`);

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = `${product.brand} ${product.name}`;
  image.loading = "lazy";
  photoButton.appendChild(image);
  photoButton.addEventListener("click", () => openProduct(product));

  const title = document.createElement("h3");
  title.textContent = product.name;

  const model = document.createElement("p");
  model.textContent = product.model;

  const price = document.createElement("strong");
  price.textContent = priceText(product);

  card.append(photoButton, title, model, price);
  return card;
}

/* Home: show three collections */
const collectionGrid = $("collection-grid");

Object.entries(collections).forEach(([key, collection]) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "collection-card";
  card.innerHTML = `
    <span class="collection-photo">ADD COLLECTION IMAGE</span>
    <strong>${collection.title}</strong>
    <small>EXPLORE COLLECTION →</small>
  `;
  card.addEventListener("click", () => showCollectionBrands(key));
  collectionGrid.appendChild(card);
});

function showCollectionBrands(key) {
  const collection = collections[key];
  $("active-collection-label").textContent = "EXPLORE THE COLLECTION";
  $("active-collection-title").textContent = collection.title;

  const grid = $("brand-grid");
  grid.replaceChildren();

  collection.brands.forEach((brand, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "brand-card";
    button.textContent = `${String(index + 1).padStart(2, "0")}  ${brand}`;
    button.addEventListener("click", () => showBrandProducts(key, brand));
    grid.appendChild(button);
  });

  $("collection-brands").hidden = false;
  $("brand-products").hidden = true;
  $("collection-brands").scrollIntoView({ behavior: "smooth", block: "start" });
}

function showBrandProducts(key, brand) {
  $("active-brand-label").textContent = collections[key].title.toUpperCase();
  $("active-brand-title").textContent = `${brand} Collection`;

  const products = allProducts.filter(product =>
    product.brand === brand && product.collection === collections[key].title
  );

  const grid = $("home-product-grid");
  grid.replaceChildren(...products.map(makeProductCard));

  $("brand-products").hidden = false;
  $("brand-products").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* Separate Products page view, showing all products */
function showPage(page, updateHistory = true) {
  const isProducts = page === "products";
  $("home-page").hidden = isProducts;
  $("products-page").hidden = !isProducts;

  if (isProducts) {
    const grid = $("all-product-grid");
    grid.replaceChildren(...allProducts.map(makeProductCard));
  }

  if (updateHistory) {
    history.pushState({ page }, "", isProducts ? "#products" : "#home");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll('[data-route="products"], [data-open-products]').forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    showPage("products");
  });
});

document.querySelectorAll('[data-route="home"], .logo').forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    showPage("home");
  });
});

window.addEventListener("popstate", () => {
  showPage(location.hash === "#products" ? "products" : "home", false);
});

/* Product details popup */
function openProduct(product) {
  selectedProduct = product;
  $("modal-brand").textContent = `${product.collection} · ${product.brand}`;
  $("modal-title").textContent = product.name;
  $("modal-price").textContent = priceText(product);
  $("modal-description").textContent = product.description;
  $("modal-model").textContent = product.model;
  $("modal-movement").textContent = product.movement;
  $("modal-material").textContent = product.material;
  $("modal-image").src = product.image;
  $("modal-image").alt = product.name;
  openModal("product-modal");
}

/* Add selected product to navbar shopping bag */
$("add-to-cart").addEventListener("click", () => {
  if (!selectedProduct) return;
  cart.push(selectedProduct);
  updateCart();
  closeModal("product-modal");
  openModal("cart-modal");
});

function updateCart() {
  $("cart-count").textContent = cart.length;
  const area = $("cart-items");
  area.replaceChildren();

  if (!cart.length) {
    area.textContent = "Your shopping bag is empty.";
    $("cart-total").textContent = "";
    return;
  }

  cart.forEach((product, index) => {
    const row = document.createElement("div");
    row.className = "cart-row";

    const name = document.createElement("span");
    name.textContent = `${product.brand} — ${product.name} (${priceText(product)})`;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      cart.splice(index, 1);
      updateCart();
    });

    row.append(name, remove);
    area.appendChild(row);
  });

  const total = cart.reduce((sum, product) => sum + product.price, 0);
  $("cart-total").textContent = total > 0
    ? `Total: USD ${total.toLocaleString()}`
    : "Total: Add product prices in script.js";
}

$("cart-open").addEventListener("click", () => {
  updateCart();
  openModal("cart-modal");
});

$("checkout-open").addEventListener("click", () => {
  if (!cart.length) {
    $("cart-items").textContent = "Add a product before checkout.";
    return;
  }

  $("order-summary").textContent = cart
    .map(product => `${product.brand} — ${product.name} — ${priceText(product)}`)
    .join("\n");

  closeModal("cart-modal");
  openModal("order-modal");
});

/* Search all brands and products */
$("search-open").addEventListener("click", () => {
  $("search-input").value = "";
  renderSearchResults("");
  openModal("search-modal");
  $("search-input").focus();
});

$("search-input").addEventListener("input", event => {
  renderSearchResults(event.target.value);
});

function renderSearchResults(query) {
  const resultArea = $("search-results");
  resultArea.replaceChildren();

  const term = query.trim().toLowerCase();
  if (!term) {
    resultArea.textContent = "Type a brand or watch name to search.";
    return;
  }

  const matches = allProducts
    .filter(product =>
      `${product.brand} ${product.name} ${product.model} ${product.collection}`
        .toLowerCase().includes(term)
    )
    .slice(0, 20);

  if (!matches.length) {
    resultArea.textContent = "No matching watches found.";
    return;
  }

  matches.forEach(product => {
    const row = document.createElement("div");
    row.className = "search-result";

    const label = document.createElement("span");
    label.textContent = `${product.brand} — ${product.name}`;

    const view = document.createElement("button");
    view.type = "button";
    view.textContent = "View";
    view.addEventListener("click", () => {
      closeModal("search-modal");
      openProduct(product);
    });

    row.append(label, view);
    resultArea.appendChild(row);
  });
}

/* Order form and on-page confirmation */
$("order-form").addEventListener("submit", event => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  const productsText = cart
    .map(product => `${product.brand} — ${product.name} — ${priceText(product)}`)
    .join("\n");

  $("order-confirmation").textContent =
    `Items:\n${productsText}\n\nName: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email || "Not provided"}\nDelivery address: ${data.address}`;

  cart = [];
  updateCart();
  event.currentTarget.reset();
  closeModal("order-modal");
  openModal("confirmation-modal");
});

/* Modal controls */
function openModal(id) {
  const modal = $(id);
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeModal(id) {
  const modal = $(id);
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");

  if (!document.querySelector(".modal-backdrop.is-open")) {
    document.body.classList.remove("modal-open");
  }
}

document.querySelectorAll(".modal-close, [data-close-modal]").forEach(button => {
  button.addEventListener("click", () => {
    const modal = button.closest(".modal-backdrop");
    if (modal) closeModal(modal.id);
  });
});

document.querySelectorAll(".modal-backdrop").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal.id);
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.is-open").forEach(modal => closeModal(modal.id));
  }
});

/* Mobile navigation */
$("menu-button").addEventListener("click", () => {
  const nav = $("main-nav");
  const isOpen = nav.classList.toggle("menu-open");
  $("menu-button").setAttribute("aria-expanded", String(isOpen));
});

/* Close mobile nav after choosing a link */
$("main-nav").addEventListener("click", event => {
  if (event.target.closest("a")) {
    $("main-nav").classList.remove("menu-open");
    $("menu-button").setAttribute("aria-expanded", "false");
  }
});

/* Date in the bottom ticker */
$("clock").textContent = new Intl.DateTimeFormat("en-GB").format(new Date());