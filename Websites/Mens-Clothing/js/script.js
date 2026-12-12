"use strict";

(() => {
  const CART_STORAGE_KEY = "urbanGentCart";
  const WISHLIST_STORAGE_KEY = "urbanGentWishlist";
  const productCards = Array.from(document.querySelectorAll(".product-card"));
  const products = new Map(
    productCards.map((card) => [
      card.dataset.productId,
      {
        id: card.dataset.productId,
        name: card.dataset.name,
        category: card.dataset.category,
        price: Number(card.dataset.price),
        originalPrice: Number(card.dataset.originalPrice),
        rating: card.dataset.rating,
        image: card.querySelector(".product-image-link img").getAttribute("src"),
        imageAlt: card.querySelector(".product-image-link img").alt
      }
    ])
  );

  const cartCount = document.getElementById("cart-count");
  const cartHeadingCount = document.getElementById("cart-heading-count");
  const cartSubtotal = document.getElementById("cart-subtotal");
  const cartItems = document.getElementById("cart-items");
  const cartDrawer = document.getElementById("cart-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const quickViewModal = document.getElementById("quick-view-modal");
  const quickViewContent = document.getElementById("quick-view-content");
  const toast = document.getElementById("toast");
  const categoryFilter = document.getElementById("category-filter");
  const searchInput = document.getElementById("product-search");
  const resultsMessage = document.getElementById("results-message");
  const emptyResults = document.getElementById("empty-results");
  let cart = readStoredCart();
  let wishlist = readStoredWishlist();
  let toastTimer;
  let previousFocus;
  let backdropTimer;

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.warn(`Unable to read ${key} from local storage.`, error);
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn(`Unable to save ${key} to local storage.`, error);
      showToast("Your browser couldn't save this change. It may not persist after you leave.");
      return false;
    }
  }

  function readStoredCart() {
    const stored = readStorage(CART_STORAGE_KEY, []);
    if (!Array.isArray(stored)) return [];

    return stored
      .filter((item) => item && products.has(item.id))
      .map((item) => ({
        id: item.id,
        quantity: Number.isSafeInteger(item.quantity) && item.quantity > 0
          ? Math.min(item.quantity, 99)
          : 1
      }));
  }

  function readStoredWishlist() {
    const stored = readStorage(WISHLIST_STORAGE_KEY, []);
    if (!Array.isArray(stored)) return new Set();
    return new Set(stored.filter((id) => products.has(id)));
  }

  function formatPrice(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);
  }

  function saveCart() {
    const saved = writeStorage(CART_STORAGE_KEY, cart);
    renderCart();
    return saved;
  }

  function renderCart() {
    const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.reduce((total, item) => {
      const product = products.get(item.id);
      return total + (product ? product.price * item.quantity : 0);
    }, 0);

    cartCount.textContent = String(totalQuantity);
    cartHeadingCount.textContent = `(${totalQuantity})`;
    cartSubtotal.textContent = formatPrice(subtotal);
    cartItems.replaceChildren();

    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.className = "cart-empty";
      empty.append("Your bag is looking a little light.");
      empty.append(document.createElement("br"));
      const exploreLink = document.createElement("a");
      exploreLink.href = "#products";
      exploreLink.append("Explore the collection ");
      const arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";
      exploreLink.append(arrow);
      empty.append(exploreLink);
      cartItems.append(empty);
      document.querySelector(".checkout-button").disabled = true;
      return;
    }

    const fragment = document.createDocumentFragment();
    cart.forEach((item) => {
      const product = products.get(item.id);
      if (!product) return;

      const row = document.createElement("article");
      row.className = "cart-item";
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.imageAlt;
      image.loading = "lazy";

      const info = document.createElement("div");
      info.className = "cart-item-info";
      const name = document.createElement("h3");
      name.textContent = product.name;
      const category = document.createElement("p");
      category.textContent = categoryLabel(product.category);
      const price = document.createElement("p");
      price.className = "cart-item-price";
      price.textContent = formatPrice(product.price);

      const quantity = document.createElement("div");
      quantity.className = "quantity-control";
      const decrease = makeCartButton("−", "Decrease quantity", item.id, "decrease");
      const amount = document.createElement("span");
      amount.textContent = String(item.quantity);
      amount.setAttribute("aria-label", `Quantity ${item.quantity}`);
      const increase = makeCartButton("+", "Increase quantity", item.id, "increase");
      quantity.append(decrease, amount, increase);
      info.append(name, category, price, quantity);

      const remove = makeCartButton("×", `Remove ${product.name} from bag`, item.id, "remove");
      remove.className = "cart-remove";
      remove.innerHTML = '<i class="fa-solid fa-trash-can" aria-hidden="true"></i>';
      row.append(image, info, remove);
      fragment.append(row);
    });

    cartItems.append(fragment);
    document.querySelector(".checkout-button").disabled = false;
  }

  function makeCartButton(text, label, productId, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.dataset.cartAction = action;
    button.dataset.productId = productId;
    return button;
  }

  function categoryLabel(category) {
    const labels = {
      "t-shirts": "T-Shirts",
      "casual-shirts": "Casual Shirts",
      "formal-shirts": "Formal Shirts",
      jeans: "Jeans",
      trousers: "Trousers",
      jackets: "Jackets"
    };
    return labels[category] || category;
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  function addToCart(productId) {
    const product = products.get(productId);
    if (!product) return;
    const existing = cart.find((item) => item.id === productId);

    if (existing) {
      existing.quantity = Math.min(existing.quantity + 1, 99);
    } else {
      cart.push({ id: productId, quantity: 1 });
    }
    if (saveCart()) showToast(`${product.name} added to your bag.`);
  }

  function updateQuantity(productId, change) {
    const item = cart.find((entry) => entry.id === productId);
    if (!item) return;
    item.quantity = Math.max(1, Math.min(99, item.quantity + change));
    saveCart();
  }

  function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
  }

  function applyFilters() {
    const selectedCategory = categoryFilter.value;
    const query = searchInput.value.trim().toLocaleLowerCase();
    let visibleCount = 0;

    productCards.forEach((card) => {
      const category = card.dataset.category;
      const categoryMatch = selectedCategory === "all"
        || category === selectedCategory
        || (selectedCategory === "shirts" && category.endsWith("-shirts"));
      const searchMatch = !query
        || `${card.dataset.name} ${categoryLabel(category)}`.toLocaleLowerCase().includes(query);
      const visible = categoryMatch && searchMatch;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    emptyResults.hidden = visibleCount > 0;
    resultsMessage.textContent = query
      ? `${visibleCount} ${visibleCount === 1 ? "piece" : "pieces"} found`
      : "";
  }

  function setCategory(category) {
    const validCategories = Array.from(categoryFilter.options, (option) => option.value);
    if (!validCategories.includes(category)) return;
    categoryFilter.value = category;
    applyFilters();
  }

  function toggleWishlist(productId, button) {
    if (!products.has(productId)) return;
    if (wishlist.has(productId)) {
      wishlist.delete(productId);
      showToast("Removed from your wishlist.");
    } else {
      wishlist.add(productId);
      showToast("Added to your wishlist.");
    }
    const saved = writeStorage(WISHLIST_STORAGE_KEY, Array.from(wishlist));
    updateWishlistButton(button, productId);
    if (!saved) return;
  }

  function updateWishlistButton(button, productId) {
    const isSaved = wishlist.has(productId);
    button.setAttribute("aria-pressed", String(isSaved));
    const name = products.get(productId).name;
    button.setAttribute("aria-label", `${isSaved ? "Remove" : "Add"} ${name} ${isSaved ? "from" : "to"} wishlist`);
    const icon = button.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-solid", isSaved);
      icon.classList.toggle("fa-regular", !isSaved);
    }
  }

  function syncWishlistButtons() {
    document.querySelectorAll('[data-action="wishlist"]').forEach((button) => {
      const productId = button.closest(".product-card")?.dataset.productId;
      if (productId && products.has(productId)) updateWishlistButton(button, productId);
    });
  }

  function openQuickView(productId) {
    const product = products.get(productId);
    if (!product || !quickViewModal) return;

    previousFocus = document.activeElement;
    quickViewContent.replaceChildren();
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.imageAlt;

    const details = document.createElement("div");
    details.className = "quick-view-details";
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = categoryLabel(product.category);
    const title = document.createElement("h2");
    title.id = "quick-view-title";
    title.textContent = product.name;
    const rating = document.createElement("p");
    rating.textContent = `★ ${product.rating} · Easy everyday style`;
    const price = document.createElement("p");
    price.className = "product-price";
    const currentPrice = document.createElement("span");
    currentPrice.textContent = formatPrice(product.price);
    const originalPrice = document.createElement("del");
    originalPrice.textContent = formatPrice(product.originalPrice);
    price.append(currentPrice, originalPrice);
    const description = document.createElement("p");
    description.textContent = "Thoughtfully selected materials and a considered fit make this an easy piece to wear on repeat.";
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "button button-dark";
    addButton.dataset.action = "add-to-cart";
    addButton.dataset.productId = product.id;
    addButton.textContent = "Add to bag";
    details.append(eyebrow, title, rating, price, description, addButton);
    quickViewContent.append(image, details);

    if (!quickViewModal.open) quickViewModal.showModal();
    document.body.classList.add("modal-open");
    quickViewModal.querySelector(".modal-close").focus();
  }

  function closeQuickView() {
    if (quickViewModal.open) quickViewModal.close();
    document.body.classList.remove("modal-open");
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }

  function openCart() {
    window.clearTimeout(backdropTimer);
    drawerBackdrop.hidden = false;
    requestAnimationFrame(() => drawerBackdrop.classList.add("is-visible"));
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    cartDrawer.querySelector(".cart-close").focus();
  }

  function closeCart() {
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    drawerBackdrop.classList.remove("is-visible");
    document.body.classList.remove("drawer-open");
    document.querySelector(".cart-toggle").focus();
    backdropTimer = window.setTimeout(() => {
      if (!cartDrawer.classList.contains("is-open")) drawerBackdrop.hidden = true;
    }, 300);
  }

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.getElementById("primary-navigation");
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    menuToggle.querySelector("i").className = isOpen ? "fa-solid fa-bars" : "fa-solid fa-xmark";
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    const categoryLink = event.target.closest("[data-category-link]");
    if (categoryLink) setCategory(categoryLink.dataset.categoryLink);
    if (event.target.closest("a")) {
      navigation.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      menuToggle.querySelector("i").className = "fa-solid fa-bars";
    }
  });

  document.querySelectorAll("[data-category-link]").forEach((link) => {
    link.addEventListener("click", () => {
      setCategory(link.dataset.categoryLink);
    });
  });

  categoryFilter.addEventListener("change", applyFilters);
  searchInput.addEventListener("input", applyFilters);

  const searchToggle = document.querySelector(".search-toggle");
  const searchPanel = document.getElementById("search-panel");
  searchToggle.addEventListener("click", () => {
    const shouldOpen = searchPanel.hidden;
    searchPanel.hidden = !shouldOpen;
    searchToggle.setAttribute("aria-expanded", String(shouldOpen));
    if (shouldOpen) searchInput.focus();
  });

  document.querySelector(".search-close").addEventListener("click", () => {
    searchPanel.hidden = true;
    searchToggle.setAttribute("aria-expanded", "false");
    searchToggle.focus();
  });

  document.getElementById("search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    applyFilters();
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
    searchPanel.hidden = true;
    searchToggle.setAttribute("aria-expanded", "false");
  });

  document.querySelector(".cart-toggle").addEventListener("click", openCart);
  document.querySelector(".cart-close").addEventListener("click", closeCart);
  document.querySelector(".continue-shopping").addEventListener("click", closeCart);
  drawerBackdrop.addEventListener("click", closeCart);

  document.querySelector(".checkout-button").addEventListener("click", () => {
    if (cart.length) showToast("Checkout isn't connected in this storefront demo.");
  });

  cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const { cartAction, productId } = button.dataset;
    if (cartAction === "increase") updateQuantity(productId, 1);
    if (cartAction === "decrease") updateQuantity(productId, -1);
    if (cartAction === "remove") removeFromCart(productId);
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const productId = button.dataset.productId || button.closest(".product-card")?.dataset.productId;
    if (!productId) return;

    if (button.dataset.action === "add-to-cart") addToCart(productId);
    if (button.dataset.action === "wishlist") toggleWishlist(productId, button);
    if (button.dataset.action === "quick-view") {
      event.preventDefault();
      openQuickView(productId);
    }
  });

  document.querySelector(".modal-close").addEventListener("click", closeQuickView);
  quickViewModal.addEventListener("click", (event) => {
    if (event.target === quickViewModal) closeQuickView();
  });
  quickViewModal.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (cartDrawer.classList.contains("is-open")) closeCart();
    if (navigation.classList.contains("is-open")) {
      navigation.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      menuToggle.querySelector("i").className = "fa-solid fa-bars";
    }
  });

  document.getElementById("newsletter-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const emailInput = document.getElementById("newsletter-email");
    const message = document.getElementById("newsletter-message");
    const email = emailInput.value.trim();
    message.classList.remove("is-error");

    if (!email || !emailInput.validity.valid) {
      message.textContent = "Please enter a valid email address.";
      message.classList.add("is-error");
      emailInput.focus();
      return;
    }

    message.textContent = "Your email is valid. Newsletter sign-up isn't connected in this demo.";
    emailInput.value = "";
  });

  const year = document.getElementById("current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  renderCart();
  syncWishlistButtons();
  applyFilters();
})();
