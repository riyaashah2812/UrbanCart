
const products = [
    {
        id: 1,
        name: "Classic Linen Shirt",
        category: "Fashion",
        price: 1499,
        tag: "BESTSELLER",
        image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=700"
    },
    {
        id: 2,
        name: "Everyday Tote Bag",
        category: "Accessories",
        price: 899,
        tag: "NEW",
        image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=700"
    },
    {
        id: 3,
        name: "Minimalist Watch",
        category: "Accessories",
        price: 2299,
        tag: "POPULAR",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700"
    },
    {
        id: 4,
        name: "Ceramic Table Vase",
        category: "Lifestyle",
        price: 1199,
        tag: "NEW",
        image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=700"
    },
    {
        id: 5,
        name: "Essential Sneakers",
        category: "Fashion",
        price: 2499,
        tag: "TRENDING",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"
    },
    {
        id: 6,
        name: "Modern Sunglasses",
        category: "Accessories",
        price: 1299,
        tag: "LIMITED",
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700"
    }
];

let cart = [];
let wishlist = [];
let currentFilter = "All";
let searchTerm = "";

const productGrid = document.getElementById("productGrid");

function renderProducts() {
    const filtered = products.filter(product => {
        const matchesCategory =
            currentFilter === "All" ||
            product.category === currentFilter;

        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm);

        const matchesWishlist =
            !wishlistOnly || wishlist.includes(product.id);

        return matchesCategory && matchesSearch && matchesWishlist;
    });

    productGrid.innerHTML = filtered.map(product => `
        <article class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">

                <span class="product-tag">${product.tag}</span>

                <button class="wishlist ${wishlist.includes(product.id) ? 'selected' : ''}"
                    onclick="toggleWishlist(${product.id})"
                    aria-label="Toggle wishlist">
                    ${wishlist.includes(product.id) ? '♥' : '♡'}
                </button>

                <button class="quick-add" onclick="addToCart(${product.id})">
                    ADD TO BAG +
                </button>
            </div>

            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">₹${product.price.toLocaleString("en-IN")}</p>
            </div>
        </article>
    `).join("");

    document.getElementById("productCount").textContent =
        `${filtered.length.toString().padStart(2, "0")} PRODUCTS`;

    if (!filtered.length) {
        productGrid.innerHTML =
            `<p>No products found. Try another search.</p>`;
    }
}

let wishlistOnly = false;

function addToCart(id) {
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ id, quantity: 1 });
    }

    updateCart();
    showToast("Added to your bag ✦");
}

function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
        showToast("Removed from wishlist");
    } else {
        wishlist.push(id);
        showToast("Added to wishlist ♥");
    }

    renderProducts();
}

function updateCart() {
    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalPrice = cart.reduce((sum, item) => {
        const product = products.find(p => p.id === item.id);
        return sum + product.price * item.quantity;
    }, 0);

    document.getElementById("cartCount").textContent = totalItems;
    document.getElementById("drawerCount").textContent = `(${totalItems})`;
    document.getElementById("cartTotal").textContent =
        `₹${totalPrice.toLocaleString("en-IN")}`;

    const cartItems = document.getElementById("cartItems");

    if (cart.length === 0) {
        cartItems.innerHTML =
            `<p class="empty-cart">Your bag is waiting for something lovely.</p>`;
        return;
    }

    cartItems.innerHTML = cart.map(item => {
        const product = products.find(p => p.id === item.id);

        return `
            <div class="cart-item">
                <img src="${product.image}" alt="${product.name}">

                <div class="cart-item-details">
                    <h4>${product.name}</h4>
                    <p>₹${product.price.toLocaleString("en-IN")}</p>

                    <div class="quantity-controls">
                        <button onclick="changeQuantity(${product.id}, -1)">−</button>
                        <span>${item.quantity}</span>
                        <button onclick="changeQuantity(${product.id}, 1)">+</button>

                        <button class="remove-item"
                            onclick="removeFromCart(${product.id})">
                            REMOVE
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

function changeQuantity(id, amount) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== id);
    }

    updateCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
    showToast("Item removed from bag");
}

// CART DRAWER

const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function openCart() {
    cartDrawer.classList.add("show");
    overlay.classList.add("show");
}

function closeCart() {
    cartDrawer.classList.remove("show");
    overlay.classList.remove("show");
}

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

// CATEGORY FILTERS

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelector(".filter.active").classList.remove("active");
        button.classList.add("active");

        currentFilter = button.dataset.filter;
        wishlistOnly = false;

        document.getElementById("wishlistBtn").textContent = "♡";
        renderProducts();
    });
});

// CATEGORY CARDS

document.querySelectorAll(".category-card").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.category;
        wishlistOnly = false;

        document.querySelectorAll(".filter").forEach(filter => {
            filter.classList.toggle(
                "active",
                filter.dataset.filter === currentFilter
            );
        });

        renderProducts();
        document.getElementById("shop").scrollIntoView();
    });
});

// SEARCH

document.getElementById("searchToggle").addEventListener("click", () => {
    document.getElementById("searchBar").classList.toggle("show");
    document.getElementById("searchInput").focus();
});

document.getElementById("searchInput").addEventListener("input", event => {
    searchTerm = event.target.value.toLowerCase().trim();
    renderProducts();
    document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
});

// WISHLIST

document.getElementById("wishlistBtn").addEventListener("click", () => {
    wishlistOnly = !wishlistOnly;
    currentFilter = "All";

    document.querySelectorAll(".filter").forEach(filter => {
        filter.classList.toggle(
            "active",
            filter.dataset.filter === "All"
        );
    });

    document.getElementById("wishlistBtn").textContent =
        wishlistOnly ? "♥" : "♡";

    renderProducts();
    document.getElementById("shop").scrollIntoView();
});

// MOBILE MENU

document.getElementById("menuBtn").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        document.getElementById("navLinks").classList.remove("open");
    });
});

// NEWSLETTER DEMO

document.getElementById("newsletterForm").addEventListener("submit", event => {
    event.preventDefault();

    document.getElementById("newsletterMessage").textContent =
        "Thank you for joining the UrbanCart community ✦";

    event.target.reset();
});

// CHECKOUT DEMO

document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Your bag is currently empty!");
        return;
    }

    showToast("Checkout demo – backend integration required");
});

// TOAST MESSAGE

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

// INITIAL RENDER

renderProducts();
updateCart();
