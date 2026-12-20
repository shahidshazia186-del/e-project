const $ = id => document.getElementById(id);

const homePage = $("home-page");
const productsPage = $("products-page");

const groups = [...document.querySelectorAll(".product-grid[data-group]")];
const productCards = [...document.querySelectorAll(".product")];

let selected = null;
let cart = [];
let favorites = [];

const brandNames = {
  rolex: "Rolex",
  omega: "Omega",
  cartier: "Cartier",
  "tag-heuer": "Tag Heuer",
  seiko: "Seiko",
  tissot: "Tissot",
  longines: "Longines",
  rado: "Rado",
  samsung: "Samsung Watch",
  garmin: "Garmin",
  "apple-watch": "Apple Watch",
  huawei: "Huawei Watch"
};

function navigate() {
  const path = (location.hash.slice(1) || "home").toLowerCase();
  const parts = path.split("/");

  const technologyPage = $("technology-page");
  technologyPage.hidden = path !== "technology";
  if (path === "technology") {
    homePage.hidden = true;
    productsPage.hidden = true;
    window.scrollTo(0, 0);
  } else if (parts[0] === "products") {
    homePage.hidden = true;
    productsPage.hidden = false;

    const groupPath = parts.slice(1).join("/");
    const brand = parts[2];

    let found = false;

    groups.forEach(group => {
      const visible = !groupPath || group.dataset.group.trim().toLowerCase() === groupPath;
      group.hidden = !visible;

      if (visible) found = true;
    });

    $("products-title").textContent =
      brandNames[brand]
        ? brandNames[brand] + " Watches"
        : "Shop All Watches";

    $("products-label").textContent =
      parts[1]
        ? parts[1].toUpperCase() + " COLLECTION"
        : "THE WATCH EDIT";

    if (!found) {
      $("products-title").textContent = "Collection Not Found";
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  } else {
    homePage.hidden = false;
    productsPage.hidden = true;

    requestAnimationFrame(() => {
      if (path === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const target = $(path);

        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  }

  $("main-nav").classList.remove("menu-open");
  $("menu-button").setAttribute("aria-expanded", "false");
}

window.addEventListener("hashchange", navigate);

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    if (link.getAttribute("href") === location.hash) {
      event.preventDefault();
      navigate();
    }
  });
});

$("menu-button").addEventListener("click", () => {
  const open = $("main-nav").classList.toggle("menu-open");

  $("menu-button").setAttribute("aria-expanded", String(open));
});

function openDialog(id) {
  document.querySelectorAll("dialog[open]").forEach(dialog => {
    dialog.close();
  });

  $(id).showModal();
  document.body.classList.add("modal-open");
}

function closeDialog() {
  document.querySelectorAll("dialog[open]").forEach(dialog => {
    dialog.close();
  });

  document.body.classList.remove("modal-open");
}

document.querySelectorAll(".close").forEach(button => {
  button.addEventListener("click", closeDialog);
});

document.querySelectorAll("dialog").forEach(dialog => {
  dialog.addEventListener("close", () => {
    if (!document.querySelector("dialog[open]")) {
      document.body.classList.remove("modal-open");
    }
  });

  dialog.addEventListener("click", event => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();

      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        dialog.close();
      }
    }
  });
});

function getProduct(card) {
  return {
    card: card,
    name: card.dataset.name,
    model: card.dataset.model || "",
    image: card.querySelector("img").getAttribute("src"),
    price: card.querySelector("small").textContent.trim(),
    amount: Number(
      card.querySelector("small").textContent.replace(/[^0-9.]/g, "")
    ),
    description: card.dataset.description || "",
    caseSize: card.dataset.case || "",
    water: card.dataset.water || "",
    movement: card.dataset.movement || "",
    material: card.dataset.material || "",
    warranty: card.dataset.warranty || ""
  };
}

function showProduct(card) {
  selected = getProduct(card);

  $("detail-image").src = selected.image;
  $("detail-image").alt = selected.name;

  $("detail-name").textContent = selected.name;
  $("detail-price").textContent = selected.price;

  $("detail-model").textContent = selected.model ? "Model: " + selected.model : "";
  $("detail-description").textContent = selected.description;

  const specs = $("detail-specs");
  specs.replaceChildren();
  [
    ["Movement", selected.movement],
    ["Case / Material", selected.material],
    ["Case size", selected.caseSize],
    ["Water resistance", selected.water],
    ["Warranty", selected.warranty]
  ].filter(([label, value]) => value).forEach(([label, value]) => {
    const li = document.createElement("li");
    const b = document.createElement("strong");
    b.textContent = label + ": ";
    li.append(b, value);
    specs.appendChild(li);
  });

  updateFavoriteButton();
  openDialog("product-dialog");
}

productCards.forEach(card => {
  card.addEventListener("click", () => showProduct(card));
});

function updateFavoriteButton() {
  const saved = selected && favorites.includes(selected.card);

  $("save-favorite").textContent =
    saved ? "♥ SAVED TO FAVORITES" : "♡ ADD TO FAVORITES";
}

$("save-favorite").addEventListener("click", () => {
  if (!selected) return;

  const index = favorites.indexOf(selected.card);

  if (index >= 0) {
    favorites.splice(index, 1);
  } else {
    favorites.push(selected.card);
  }

  updateFavoriteButton();
});

function addResult(container, card) {
  const row = document.createElement("div");

  const name = document.createElement("span");
  name.textContent = card.dataset.name;

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "View →";

  button.addEventListener("click", () => {
    showProduct(card);
  });

  row.append(name, button);
  container.appendChild(row);
}

$("favorites-open").addEventListener("click", () => {
  const list = $("favorites-list");
  list.replaceChildren();

  if (!favorites.length) {
    list.textContent = "No favorite watches yet.";
  }

  favorites.forEach(card => addResult(list, card));

  openDialog("favorites-dialog");
});

$("search-open").addEventListener("click", () => {
  $("search-input").value = "";
  $("search-results").textContent = "Search by brand or watch name.";

  openDialog("search-dialog");
  $("search-input").focus();
});

$("search-input").addEventListener("input", event => {
  const term = event.target.value.trim().toLowerCase();
  const results = $("search-results");

  results.replaceChildren();

  if (!term) {
    results.textContent = "Search by brand or watch name.";
    return;
  }

  const matches = productCards.filter(card =>
    card.dataset.name.toLowerCase().includes(term)
  );

  if (!matches.length) {
    results.textContent = "No matching watches found.";
    return;
  }

  matches.forEach(card => addResult(results, card));
});

function updateCart() {
  $("cart-count").textContent = cart.length;

  const area = $("cart-items");
  area.replaceChildren();

  if (!cart.length) {
    area.textContent = "Your shopping bag is empty.";
  }

  cart.forEach((card, index) => {
    const product = getProduct(card);
    const row = document.createElement("div");

    const name = document.createElement("span");
    name.textContent = product.name + " — " + product.price;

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

  const total = cart.reduce((sum, card) => {
    return sum + getProduct(card).amount;
  }, 0);

  const unpriced = cart.filter(card => !getProduct(card).amount).length;

  $("cart-total").textContent =
    cart.length
      ? "Total: PKR " + total.toLocaleString() +
        (unpriced ? " (" + unpriced + " item(s) price on request, not included)" : "")
      : "";

  $("checkout").disabled = cart.length === 0;
}

$("add-cart").addEventListener("click", () => {
  if (!selected) return;

  cart.push(selected.card);

  updateCart();
  openDialog("cart-dialog");
});

$("cart-open").addEventListener("click", () => {
  updateCart();
  openDialog("cart-dialog");
});

$("checkout").addEventListener("click", () => {
  if (!cart.length) return;

  $("order-summary").textContent = cart.map(card => {
    const product = getProduct(card);

    return product.name + " — " + product.price;
  }).join("\n");

  openDialog("order-dialog");
});

$("order-form").addEventListener("submit", event => {
  event.preventDefault();

  if (!cart.length) return;

  const data = Object.fromEntries(
    new FormData(event.currentTarget).entries()
  );

  const items = cart.map(card => {
    const product = getProduct(card);

    return product.name + " — " + product.price;
  }).join("\n");

  const total = cart.reduce((sum, card) => {
    return sum + getProduct(card).amount;
  }, 0);

  $("confirmation").textContent =
    "Items:\n" + items +
    "\n\nName: " + data.name +
    "\nPhone: " + data.phone +
    "\nEmail: " + (data.email || "Not provided") +
    "\nAddress: " + data.address +
    "\nTotal: PKR " + total.toLocaleString() +
    "\n\nDemo order summary. No order was sent to a server.";

  cart = [];
  updateCart();

  event.currentTarget.reset();

  openDialog("confirmation-dialog");
});

updateCart();
navigate();