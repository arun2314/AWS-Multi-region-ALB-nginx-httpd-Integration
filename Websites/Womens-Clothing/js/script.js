"use strict";

(() => {
  const CART_STORAGE_KEY = "eleganceStudioCart";
  const WISHLIST_STORAGE_KEY = "eleganceStudioWishlist";
  const products = [
    { id: "es-101", name: "The Sunday Midi Dress", category: "dresses", price: 2899, originalPrice: 3899, rating: "4.9", badge: "Bestseller", image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=80", alt: "Elegant floral midi dress" },
    { id: "es-102", name: "Soft Touch Ribbed Top", category: "tops", price: 1299, originalPrice: 1799, rating: "4.8", badge: "New", image: "https://images.unsplash.com/photo-1566206091558-7f218b696731?auto=format&fit=crop&w=800&q=80", alt: "Women's ribbed top styled for everyday" },
    { id: "es-103", name: "Linen Blend Oversized Shirt", category: "shirts", price: 2199, originalPrice: 2899, rating: "4.7", badge: "", image: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=800&q=80", alt: "Relaxed linen blend shirt" },
    { id: "es-104", name: "Everyday Straight Jeans", category: "jeans", price: 2599, originalPrice: 3499, rating: "4.9", badge: "Bestseller", image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80", alt: "Classic straight-leg blue jeans" },
    { id: "es-105", name: "Printed Anarkali Kurta", category: "ethnic", price: 3299, originalPrice: 4299, rating: "4.8", badge: "New", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80", alt: "Printed festive ethnic outfit" },
    { id: "es-106", name: "Satin Pleated Midi Skirt", category: "skirts", price: 1999, originalPrice: 2699, rating: "4.6", badge: "", image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80", alt: "Flowing pleated midi skirt" },
    { id: "es-107", name: "The Weekend Co-ord", category: "co-ords", price: 3499, originalPrice: 4599, rating: "4.9", badge: "Trending", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80", alt: "Coordinated relaxed women's outfit" },
    { id: "es-108", name: "Everyday Mini Shoulder Bag", category: "accessories", price: 1899, originalPrice: 2499, rating: "4.7", badge: "New", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80", alt: "Minimal structured shoulder bag" },
    { id: "es-109", name: "Côte d'Azur Wrap Dress", category: "dresses", price: 3199, originalPrice: 4199, rating: "4.8", badge: "Trending", image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80", alt: "Light, feminine wrap dress" },
    { id: "es-110", name: "Essential Cotton T-Shirt", category: "tops", price: 999, originalPrice: 1399, rating: "4.7", badge: "", image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80", alt: "Classic cotton women's tee" },
    { id: "es-111", name: "Indigo Wide-Leg Denim", category: "jeans", price: 2799, originalPrice: 3699, rating: "4.8", badge: "Bestseller", image: "https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=800&q=80", alt: "Wide-leg indigo denim jeans" },
    { id: "es-112", name: "Handworked Festive Set", category: "ethnic", price: 4299, originalPrice: 5599, rating: "4.9", badge: "Limited", image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80", alt: "Elegant handworked festive wear" }
  ];

  const categoryNames = { dresses: "Dresses", tops: "Tops & T-Shirts", shirts: "Casual Shirts", jeans: "Jeans & Denim", ethnic: "Ethnic Wear", skirts: "Skirts", "co-ords": "Co-ord Sets", accessories: "Accessories" };
  const productGrid = document.getElementById("product-grid");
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
  let backdropTimer;
  let previousFocus;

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
    return stored.filter((item) => item && products.some((product) => product.id === item.id))
      .map((item) => ({ id: item.id, quantity: Number.isSafeInteger(item.quantity) && item.quantity > 0 ? Math.min(item.quantity, 99) : 1 }));
  }

  function readStoredWishlist() {
    const stored = readStorage(WISHLIST_STORAGE_KEY, []);
    if (!Array.isArray(stored)) return new Set();
    return new Set(stored.filter((id) => products.some((product) => product.id === id)));
  }

  function formatPrice(amount) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
  }

  function getProduct(productId) {
    return products.find((product) => product.id === productId);
  }

  function discountPercent(product) {
    return Math.round((1 - product.price / product.originalPrice) * 100);
  }

  function productCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;
    card.dataset.category = product.category;
    card.dataset.name = product.name;
    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image-wrap";
    const imageLink = document.createElement("a");
    imageLink.className = "product-image-link";
    imageLink.href = "#quick-view";
    imageLink.dataset.action = "quick-view";
    imageLink.setAttribute("aria-label", `Quick view ${product.name}`);
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.alt;
    image.loading = "lazy";
    imageLink.append(image);
    imageWrap.append(imageLink);

    if (product.badge) {
      const badge = document.createElement("span");
      badge.className = `product-badge${product.badge === "New" ? " product-badge-sale" : ""}`;
      badge.textContent = product.badge;
      imageWrap.append(badge);
    }
    const wishlistButton = document.createElement("button");
    wishlistButton.className = "wishlist-button";
    wishlistButton.type = "button";
    wishlistButton.dataset.action = "wishlist";
    wishlistButton.setAttribute("aria-pressed", String(wishlist.has(product.id)));
    wishlistButton.setAttribute("aria-label", `${wishlist.has(product.id) ? "Remove" : "Add"} ${product.name} ${wishlist.has(product.id) ? "from" : "to"} wishlist`);
    const heart = document.createElement("i");
    heart.className = `${wishlist.has(product.id) ? "fa-solid" : "fa-regular"} fa-heart`;
    heart.setAttribute("aria-hidden", "true");
    wishlistButton.append(heart);
    imageWrap.append(wishlistButton);

    const quickView = document.createElement("button");
    quickView.type = "button";
    quickView.className = "quick-view-button";
    quickView.dataset.action = "quick-view";
    quickView.textContent = "Quick view";
    imageWrap.append(quickView);
    const info = document.createElement("div");
    info.className = "product-info";
    const titleRow = document.createElement("div");
    titleRow.className = "product-title-row";
    const title = document.createElement("h3");
    title.textContent = product.name;
    const rating = document.createElement("span");
    rating.className = "product-rating";
    rating.innerHTML = `<i class="fa-solid fa-star" aria-hidden="true"></i> ${product.rating}`;
    titleRow.append(title, rating);
    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = categoryNames[product.category];
    const price = document.createElement("p");
    price.className = "product-price";
    const currentPrice = document.createElement("span");
    currentPrice.textContent = formatPrice(product.price);
    const originalPrice = document.createElement("del");
    originalPrice.textContent = formatPrice(product.originalPrice);
    const discount = document.createElement("span");
    discount.className = "discount";
    discount.textContent = `${discountPercent(product)}% off`;
    price.append(currentPrice, originalPrice, discount);
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "button button-add";
    addButton.dataset.action = "add-to-cart";
    addButton.textContent = "Add to bag";
    info.append(titleRow, category, price, addButton);
    card.append(imageWrap, info);
    return card;
  }

  function renderProducts() {
    const fragment = document.createDocumentFragment();
    products.forEach((product) => fragment.append(productCard(product)));
    productGrid.replaceChildren(fragment);
    renderCollection("arrivals-grid", ["es-102", "es-105", "es-108"]);
    renderCollection("bestsellers-grid", ["es-101", "es-104", "es-111"]);
    renderCollection("trending-grid", ["es-107", "es-109", "es-112"]);
    applyFilters();
  }

  function renderCollection(gridId, productIds) {
    const grid = document.getElementById(gridId);
    const fragment = document.createDocumentFragment();
    productIds.forEach((id) => {
      const product = getProduct(id);
      if (product) fragment.append(productCard(product));
    });
    grid.replaceChildren(fragment);
  }

  function categoryLabel(category) {
    return categoryNames[category] || category;
  }

  function applyFilters() {
    const selectedCategory = categoryFilter.value;
    const query = searchInput.value.trim().toLocaleLowerCase();
    let visibleCount = 0;
    productGrid.querySelectorAll(".product-card").forEach((card) => {
      const categoryMatch = selectedCategory === "all" || card.dataset.category === selectedCategory;
      const product = getProduct(card.dataset.productId);
      const searchMatch = !query || `${product.name} ${categoryLabel(product.category)}`.toLocaleLowerCase().includes(query);
      card.hidden = !(categoryMatch && searchMatch);
      if (!card.hidden) visibleCount += 1;
    });
    emptyResults.hidden = visibleCount > 0;
    resultsMessage.textContent = query ? `${visibleCount} ${visibleCount === 1 ? "piece" : "pieces"} found` : "";
  }

  function setCategory(category) {
    const options = Array.from(categoryFilter.options, (option) => option.value);
    if (!options.includes(category)) return;
    categoryFilter.value = category;
    applyFilters();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
  }

  function renderCart() {
    const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.reduce((total, item) => {
      const product = getProduct(item.id);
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
      const explore = document.createElement("a");
      explore.href = "#products";
      explore.textContent = "Explore the collection ↗";
      empty.append(explore);
      cartItems.append(empty);
      document.querySelector(".checkout-button").disabled = true;
      return;
    }
    const fragment = document.createDocumentFragment();
    cart.forEach((item) => {
      const product = getProduct(item.id);
      if (!product) return;
      const row = document.createElement("article");
      row.className = "cart-item";
      const image = document.createElement("img");
      image.src = product.image;
      image.alt = product.alt;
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

  function saveCart() {
    const saved = writeStorage(CART_STORAGE_KEY, cart);
    renderCart();
    return saved;
  }

  function addToCart(productId) {
    const product = getProduct(productId);
    if (!product) return;
    const existing = cart.find((item) => item.id === productId);
    if (existing) existing.quantity = Math.min(existing.quantity + 1, 99);
    else cart.push({ id: productId, quantity: 1 });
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

  function toggleWishlist(productId, button) {
    const product = getProduct(productId);
    if (!product) return;
    if (wishlist.has(productId)) {
      wishlist.delete(productId);
      showToast("Removed from your wishlist.");
    } else {
      wishlist.add(productId);
      showToast("Added to your wishlist.");
    }
    writeStorage(WISHLIST_STORAGE_KEY, Array.from(wishlist));
    const saved = wishlist.has(productId);
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute("aria-label", `${saved ? "Remove" : "Add"} ${product.name} ${saved ? "from" : "to"} wishlist`);
    document.querySelectorAll(".wishlist-button").forEach((wishlistButton) => {
      if (wishlistButton.closest(".product-card")?.dataset.productId !== productId) return;
      wishlistButton.setAttribute("aria-pressed", String(saved));
      wishlistButton.setAttribute("aria-label", `${saved ? "Remove" : "Add"} ${product.name} ${saved ? "from" : "to"} wishlist`);
      const wishlistIcon = wishlistButton.querySelector("i");
      wishlistIcon.classList.toggle("fa-solid", saved);
      wishlistIcon.classList.toggle("fa-regular", !saved);
    });
  }

  function openQuickView(productId) {
    const product = getProduct(productId);
    if (!product) return;
    previousFocus = document.activeElement;
    quickViewContent.replaceChildren();
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.alt;
    const details = document.createElement("div");
    details.className = "quick-view-details";
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = categoryLabel(product.category);
    const title = document.createElement("h2");
    title.id = "quick-view-title";
    title.textContent = product.name;
    const rating = document.createElement("p");
    rating.textContent = `★ ${product.rating} · Made for moments big and small`;
    const price = document.createElement("p");
    price.className = "product-price";
    const current = document.createElement("span");
    current.textContent = formatPrice(product.price);
    const original = document.createElement("del");
    original.textContent = formatPrice(product.originalPrice);
    price.append(current, original);
    const description = document.createElement("p");
    description.textContent = "Thoughtfully selected materials and a considered fit make this an easy piece to wear on repeat.";
    const add = document.createElement("button");
    add.type = "button";
    add.className = "button button-dark";
    add.dataset.action = "add-to-cart";
    add.dataset.productId = product.id;
    add.textContent = "Add to bag";
    details.append(eyebrow, title, rating, price, description, add);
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
    if (event.target.closest("a")) closeMobileNavigation();
  });
  function closeMobileNavigation() {
    navigation.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    menuToggle.querySelector("i").className = "fa-solid fa-bars";
  }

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
    if (navigation.classList.contains("is-open")) closeMobileNavigation();
    if (searchPanel.hidden === false) {
      searchPanel.hidden = true;
      searchToggle.setAttribute("aria-expanded", "false");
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
    message.textContent = "Thanks! This storefront demo doesn't submit emails to a mailing list.";
    emailInput.value = "";
  });

  document.getElementById("current-year").textContent = String(new Date().getFullYear());
  renderProducts();
  renderCart();
})();
