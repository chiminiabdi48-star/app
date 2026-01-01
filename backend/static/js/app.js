// NexusStore - Gaming E-commerce SPA
// Pure JavaScript Application with SQLite Backend

const API_URL = '/api';

// State Management
const state = {
    products: [],
    categories: ['All'],
    cart: [],
    wishlist: [],
    user: null,
    currentView: 'home',
    selectedProduct: null,
    viewHistory: ['home'],
    searchQuery: '',
    selectedCategory: 'All',
    sortBy: 'default',
    sessionId: localStorage.getItem('nexus_session') || generateSessionId(),
    authMode: 'login'
};

// Initialize session
function generateSessionId() {
    const id = 'sess_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    localStorage.setItem('nexus_session', id);
    return id;
}

// API Functions
async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'API Error');
        }
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

async function loadProducts() {
    try {
        const params = new URLSearchParams();
        if (state.selectedCategory !== 'All') {
            params.append('category', state.selectedCategory);
        }
        if (state.searchQuery) {
            params.append('search', state.searchQuery);
        }
        const url = `/products${params.toString() ? '?' + params.toString() : ''}`;
        state.products = await fetchAPI(url);
        sortProducts();
    } catch (error) {
        console.error('Failed to load products:', error);
    }
}

async function loadCategories() {
    try {
        state.categories = await fetchAPI('/categories');
    } catch (error) {
        console.error('Failed to load categories:', error);
    }
}

async function loadCart() {
    try {
        const items = await fetchAPI(`/cart/${state.sessionId}`);
        state.cart = items.map(item => ({
            ...item.product,
            quantity: item.quantity
        }));
        updateBadges();
    } catch (error) {
        console.error('Failed to load cart:', error);
    }
}

async function loadWishlist() {
    try {
        const items = await fetchAPI(`/wishlist/${state.sessionId}`);
        state.wishlist = items.map(item => item.product);
        updateBadges();
    } catch (error) {
        console.error('Failed to load wishlist:', error);
    }
}

async function addToCart(product) {
    if (isInCart(product.id)) return;
    try {
        await fetchAPI(`/cart/${state.sessionId}`, {
            method: 'POST',
            body: JSON.stringify({ product_id: product.id, quantity: 1 })
        });
        state.cart.push({ ...product, quantity: 1 });
        updateBadges();
        renderCurrentView();
    } catch (error) {
        console.error('Failed to add to cart:', error);
    }
}

async function updateCartQuantity(productId, quantity) {
    try {
        if (quantity <= 0) {
            await removeFromCart(productId);
            return;
        }
        await fetchAPI(`/cart/${state.sessionId}/${productId}`, {
            method: 'PUT',
            body: JSON.stringify({ product_id: productId, quantity })
        });
        const item = state.cart.find(i => i.id === productId);
        if (item) item.quantity = quantity;
        renderCurrentView();
    } catch (error) {
        console.error('Failed to update cart:', error);
    }
}

async function removeFromCart(productId) {
    try {
        await fetchAPI(`/cart/${state.sessionId}/${productId}`, {
            method: 'DELETE'
        });
        state.cart = state.cart.filter(i => i.id !== productId);
        updateBadges();
        renderCurrentView();
    } catch (error) {
        console.error('Failed to remove from cart:', error);
    }
}

async function clearCart() {
    try {
        await fetchAPI(`/cart/${state.sessionId}`, {
            method: 'DELETE'
        });
        state.cart = [];
        updateBadges();
        renderCurrentView();
    } catch (error) {
        console.error('Failed to clear cart:', error);
    }
}

async function addToWishlist(product) {
    if (isInWishlist(product.id)) {
        await removeFromWishlist(product.id);
        return;
    }
    try {
        await fetchAPI(`/wishlist/${state.sessionId}`, {
            method: 'POST',
            body: JSON.stringify({ product_id: product.id })
        });
        state.wishlist.push(product);
        updateBadges();
        renderCurrentView();
    } catch (error) {
        console.error('Failed to add to wishlist:', error);
    }
}

async function removeFromWishlist(productId) {
    try {
        await fetchAPI(`/wishlist/${state.sessionId}/${productId}`, {
            method: 'DELETE'
        });
        state.wishlist = state.wishlist.filter(i => i.id !== productId);
        updateBadges();
        renderCurrentView();
    } catch (error) {
        console.error('Failed to remove from wishlist:', error);
    }
}

// Helper Functions
function isInCart(productId) {
    return state.cart.some(item => item.id === productId);
}

function isInWishlist(productId) {
    return state.wishlist.some(item => item.id === productId);
}

function getCartTotal() {
    return state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function sortProducts() {
    if (state.sortBy === 'price-low') {
        state.products.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === 'price-high') {
        state.products.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === 'rating') {
        state.products.sort((a, b) => b.rating - a.rating);
    }
}

function updateBadges() {
    document.getElementById('cartBadge').textContent = state.cart.length;
    document.getElementById('wishlistBadge').textContent = state.wishlist.length;
}

function updateAuthButton() {
    const btn = document.getElementById('authBtn');
    if (state.user) {
        btn.textContent = state.user.name;
        btn.onclick = logout;
    } else {
        btn.textContent = 'Sign In';
        btn.onclick = openAuthModal;
    }
}

// Navigation
function navigate(view, product = null) {
    if (product) state.selectedProduct = product;
    state.viewHistory.push(view);
    state.currentView = view;
    renderCurrentView();
    window.scrollTo(0, 0);
}

function goBack() {
    if (state.viewHistory.length > 1) {
        state.viewHistory.pop();
        state.currentView = state.viewHistory[state.viewHistory.length - 1];
        renderCurrentView();
    }
}

// Mobile Menu
function toggleMobileMenu() {
    document.getElementById('mobileMenu').classList.toggle('active');
}

function closeMobileMenu() {
    document.getElementById('mobileMenu').classList.remove('active');
}

// Search
function handleSearch(event) {
    if (event.key === 'Enter' || event.type === 'change') {
        const input = event.target;
        state.searchQuery = input.value;
        if (state.currentView !== 'products') {
            navigate('products');
        } else {
            loadProducts().then(renderCurrentView);
        }
    }
}

// Auth Modal
function openAuthModal() {
    document.getElementById('authModal').classList.add('active');
    switchAuthTab('login');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.remove('active');
    document.getElementById('authForm').reset();
}

function switchAuthTab(mode) {
    state.authMode = mode;
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    const nameGroup = document.getElementById('nameGroup');
    const forgotPassword = document.getElementById('forgotPassword');
    const authTitle = document.getElementById('authTitle');
    const authSubtitle = document.getElementById('authSubtitle');
    const authSubmit = document.getElementById('authSubmit');

    if (mode === 'login') {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        nameGroup.style.display = 'none';
        forgotPassword.style.display = 'block';
        authTitle.textContent = 'Welcome Back';
        authSubtitle.textContent = 'Sign in to continue';
        authSubmit.textContent = 'Sign In';
    } else {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        nameGroup.style.display = 'block';
        forgotPassword.style.display = 'none';
        authTitle.textContent = 'Create Account';
        authSubtitle.textContent = 'Join the gaming community';
        authSubmit.textContent = 'Create Account';
    }
}

async function handleAuth(event) {
    event.preventDefault();
    const email = document.getElementById('authEmail').value;
    const password = document.getElementById('authPassword').value;
    const name = document.getElementById('authName').value;

    try {
        if (state.authMode === 'login') {
            const user = await fetchAPI('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });
            state.user = user;
        } else {
            const user = await fetchAPI('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ name, email, password })
            });
            state.user = user;
        }
        localStorage.setItem('nexus_user', JSON.stringify(state.user));
        closeAuthModal();
        updateAuthButton();
    } catch (error) {
        alert(error.message || 'Authentication failed');
    }
}

function logout() {
    state.user = null;
    localStorage.removeItem('nexus_user');
    updateAuthButton();
}

function togglePassword() {
    const input = document.getElementById('authPassword');
    const icon = document.getElementById('eyeIcon');
    if (input.type === 'password') {
        input.type = 'text';
        icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" x2="23" y1="1" y2="23"/>';
    } else {
        input.type = 'password';
        icon.innerHTML = '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
    }
}

// Render Functions
function renderCurrentView() {
    const main = document.getElementById('mainContent');
    switch (state.currentView) {
        case 'home':
            main.innerHTML = renderHome();
            break;
        case 'products':
            main.innerHTML = renderProducts();
            break;
        case 'product':
            main.innerHTML = renderProductDetail();
            break;
        case 'cart':
            main.innerHTML = renderCart();
            break;
        case 'wishlist':
            main.innerHTML = renderWishlist();
            break;
        default:
            main.innerHTML = renderHome();
    }
}

function renderHome() {
    return `
        ${renderHero()}
        ${renderProductsSection()}
        ${renderTestimonials()}
    `;
}

function renderHero() {
    return `
        <section class="hero">
            <div class="hero-bg">
                <div class="hero-glow-1"></div>
                <div class="hero-glow-2"></div>
                <div class="hero-grid"></div>
            </div>
            <div class="hero-content">
                <div class="hero-tag">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>
                    </svg>
                    <span>Premium Gaming Marketplace</span>
                </div>
                <h1>Level Up Your<span>Gaming Experience</span></h1>
                <p>Discover premium gaming accounts, exclusive digital products, and top-tier peripherals. Your trusted destination for all things gaming.</p>
                <div class="hero-buttons">
                    <button class="btn-primary btn-large" onclick="navigate('products')">
                        Browse Products
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
                        </svg>
                    </button>
                    <button class="btn-outline btn-large">Learn More</button>
                </div>
                <div class="trust-badges">
                    <div class="trust-badge">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>
                        </svg>
                        <span>Secure Payments</span>
                    </div>
                    <div class="trust-badge">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>
                        </svg>
                        <span>Instant Delivery</span>
                    </div>
                    <div class="trust-badge">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
                        </svg>
                        <span>Premium Quality</span>
                    </div>
                </div>
            </div>
        </section>
    `;
}

function renderProductsSection() {
    return `
        <section class="products-section">
            <div class="section-header">
                <div>
                    <h2>Featured Products</h2>
                    <p>Discover our curated selection of premium gaming products</p>
                </div>
                <div class="section-controls">
                    <select class="sort-select" onchange="handleSort(this.value)">
                        <option value="default">Default</option>
                        <option value="price-low" ${state.sortBy === 'price-low' ? 'selected' : ''}>Price: Low to High</option>
                        <option value="price-high" ${state.sortBy === 'price-high' ? 'selected' : ''}>Price: High to Low</option>
                        <option value="rating" ${state.sortBy === 'rating' ? 'selected' : ''}>Top Rated</option>
                    </select>
                </div>
            </div>
            <div class="category-filters">
                ${state.categories.map(cat => `
                    <button class="filter-btn ${state.selectedCategory === cat ? 'active' : ''}" onclick="handleCategory('${cat}')">${cat}</button>
                `).join('')}
            </div>
            <div class="product-grid">
                ${state.products.length > 0 ? state.products.map(product => renderProductCard(product)).join('') : `
                    <div class="empty-state" style="grid-column: 1 / -1;">
                        <div class="empty-icon">
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
                            </svg>
                        </div>
                        <h3>No products found</h3>
                        <p>Try adjusting your search or filter criteria</p>
                    </div>
                `}
            </div>
        </section>
    `;
}

function renderProducts() {
    return renderProductsSection();
}

function renderProductCard(product) {
    const discount = product.original_price ? Math.round(((product.original_price - product.price) / product.original_price) * 100) : 0;
    const inCart = isInCart(product.id);
    const inWishlist = isInWishlist(product.id);
    const badgeClass = product.badge ? `badge-${product.badge.toLowerCase().replace(' ', '')}` : '';

    return `
        <div class="product-card" onclick="navigate('product', ${JSON.stringify(product).replace(/"/g, '&quot;')})">
            <div class="product-image">
                <img src="${product.images[0]}" alt="${product.name}">
                <div class="product-image-overlay"></div>
                ${product.badge ? `<span class="product-badge ${badgeClass}">${product.badge}</span>` : ''}
                ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ''}
                <button class="wishlist-btn ${inWishlist ? 'active' : ''}" onclick="event.stopPropagation(); addToWishlist(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
                    </svg>
                </button>
            </div>
            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <h3 class="product-name">${product.name}</h3>
                <div class="product-rating">
                    <div class="rating-stars">
                        <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    </div>
                    <span class="rating-value">${product.rating}</span>
                    <span class="rating-count">| ${product.reviews} reviews</span>
                </div>
                <div class="product-footer">
                    <div class="product-price">
                        <span class="current-price">$${product.price.toFixed(2)}</span>
                        ${product.original_price > product.price ? `<span class="original-price">$${product.original_price.toFixed(2)}</span>` : ''}
                    </div>
                    <button class="add-to-cart-btn ${inCart ? 'added' : ''}" onclick="event.stopPropagation(); addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                        ${inCart ? `
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="20 6 9 17 4 12"/>
                            </svg>
                            Added
                        ` : `
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                            </svg>
                            Add
                        `}
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderProductDetail() {
    const product = state.selectedProduct;
    if (!product) return '';

    const discount = product.original_price ? Math.round(((product.original_price - product.price) / product.original_price) * 100) : 0;
    const inCart = isInCart(product.id);
    const inWishlist = isInWishlist(product.id);

    return `
        <section class="product-detail">
            <button class="back-btn" onclick="goBack()">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
                </svg>
                Back to Products
            </button>
            
            <div class="product-detail-grid">
                <div class="product-gallery">
                    <div class="main-image">
                        <img id="mainProductImage" src="${product.images[0]}" alt="${product.name}">
                        ${product.images.length > 1 ? `
                            <button class="image-nav prev" onclick="changeImage(-1)">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="m15 18-6-6 6-6"/>
                                </svg>
                            </button>
                            <button class="image-nav next" onclick="changeImage(1)">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="m9 18 6-6-6-6"/>
                                </svg>
                            </button>
                        ` : ''}
                        ${product.badge ? `<span class="product-badge badge-${product.badge.toLowerCase().replace(' ', '')}">${product.badge}</span>` : ''}
                    </div>
                    <div class="thumbnail-list">
                        ${product.images.map((img, idx) => `
                            <button class="thumbnail ${idx === 0 ? 'active' : ''}" onclick="selectImage(${idx}, '${img}')">
                                <img src="${img}" alt="${product.name} ${idx + 1}">
                            </button>
                        `).join('')}
                    </div>
                </div>
                
                <div class="product-detail-info">
                    <p class="detail-category">${product.category}</p>
                    <h1 class="detail-title">${product.name}</h1>
                    
                    <div class="detail-rating">
                        <div class="rating-stars">
                            ${[...Array(5)].map((_, i) => `
                                <svg viewBox="0 0 24 24" style="color: ${i < Math.floor(product.rating) ? '#fbbf24' : '#3f3f46'}; fill: ${i < Math.floor(product.rating) ? '#fbbf24' : 'none'}">
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                                </svg>
                            `).join('')}
                        </div>
                        <span class="rating-value">${product.rating}</span>
                        <span class="rating-count">(${product.reviews} reviews)</span>
                    </div>
                    
                    <div class="detail-price">
                        <span class="current-price">$${product.price.toFixed(2)}</span>
                        ${product.original_price > product.price ? `
                            <span class="original-price">$${product.original_price.toFixed(2)}</span>
                            <span class="save-badge">Save ${discount}%</span>
                        ` : ''}
                    </div>
                    
                    <p class="detail-description">${product.description}</p>
                    
                    <div class="detail-features">
                        <h3>Key Features</h3>
                        <div class="features-grid">
                            ${product.features.map(feature => `
                                <div class="feature-item">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="20 6 9 17 4 12"/>
                                    </svg>
                                    <span>${feature}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="detail-actions">
                        <div class="quantity-selector">
                            <span>Quantity:</span>
                            <div class="quantity-controls">
                                <button class="qty-btn" onclick="updateDetailQty(-1)">-</button>
                                <span class="qty-value" id="detailQty">1</span>
                                <button class="qty-btn" onclick="updateDetailQty(1)">+</button>
                            </div>
                        </div>
                        
                        <div class="action-buttons">
                            <button class="btn-primary ${inCart ? 'added' : ''}" onclick="addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})" ${inCart ? 'disabled' : ''}>
                                ${inCart ? `
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="20 6 9 17 4 12"/>
                                    </svg>
                                    Added to Cart
                                ` : `
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                                    </svg>
                                    Add to Cart
                                `}
                            </button>
                            <button class="btn-outline ${inWishlist ? 'active' : ''}" onclick="addToWishlist(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                    
                    <div class="detail-trust">
                        <div class="detail-trust-item">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>
                            </svg>
                            <p>Secure Payment</p>
                        </div>
                        <div class="detail-trust-item">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>
                            </svg>
                            <p>Instant Delivery</p>
                        </div>
                        <div class="detail-trust-item">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m9 9a9 9 0 0 1-9-9m9 9c1.66 0 3-4.03 3-9s-1.34-9-3-9m0 18c-1.66 0-3-4.03-3-9s1.34-9 3-9m-9 9a9 9 0 0 1 9-9"/>
                            </svg>
                            <p>24/7 Support</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    `;
}

let currentImageIndex = 0;

function changeImage(direction) {
    const product = state.selectedProduct;
    currentImageIndex = (currentImageIndex + direction + product.images.length) % product.images.length;
    selectImage(currentImageIndex, product.images[currentImageIndex]);
}

function selectImage(index, src) {
    currentImageIndex = index;
    document.getElementById('mainProductImage').src = src;
    document.querySelectorAll('.thumbnail').forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
    });
}

let detailQty = 1;
function updateDetailQty(change) {
    detailQty = Math.max(1, detailQty + change);
    document.getElementById('detailQty').textContent = detailQty;
}

function renderCart() {
    if (state.cart.length === 0) {
        return `
            <section class="page-section">
                <button class="back-btn" onclick="goBack()">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
                    </svg>
                    Back
                </button>
                <div class="empty-state">
                    <div class="empty-icon">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                        </svg>
                    </div>
                    <h3>Your cart is empty</h3>
                    <p>Looks like you haven't added anything yet.</p>
                    <button class="btn-primary btn-large" onclick="navigate('products')">Browse Products</button>
                </div>
            </section>
        `;
    }

    const subtotal = getCartTotal();
    const shipping = subtotal > 100 ? 0 : 9.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    return `
        <section class="page-section">
            <button class="back-btn" onclick="goBack()">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
                </svg>
                Back
            </button>
            
            <div class="page-header">
                <h1>Shopping Cart</h1>
                <button class="clear-btn" onclick="clearCart()">Clear Cart</button>
            </div>
            
            <div class="cart-layout">
                <div class="cart-items">
                    ${state.cart.map(item => `
                        <div class="cart-item">
                            <div class="cart-item-image" onclick="navigate('product', ${JSON.stringify(item).replace(/"/g, '&quot;')})">
                                <img src="${item.images[0]}" alt="${item.name}">
                            </div>
                            <div class="cart-item-info">
                                <p class="cart-item-category">${item.category}</p>
                                <h3 class="cart-item-name" onclick="navigate('product', ${JSON.stringify(item).replace(/"/g, '&quot;')})">${item.name}</h3>
                                <div class="cart-item-controls">
                                    <div class="quantity-controls">
                                        <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">-</button>
                                        <span class="qty-value">${item.quantity}</span>
                                        <button class="qty-btn" onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
                                    </div>
                                    <span class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            </div>
                            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                                </svg>
                            </button>
                        </div>
                    `).join('')}
                </div>
                
                <div class="order-summary">
                    <h2>Order Summary</h2>
                    <div class="summary-row">
                        <span>Subtotal</span>
                        <span>$${subtotal.toFixed(2)}</span>
                    </div>
                    <div class="summary-row">
                        <span>Shipping</span>
                        <span>${shipping === 0 ? 'Free' : '$' + shipping.toFixed(2)}</span>
                    </div>
                    <div class="summary-row">
                        <span>Tax</span>
                        <span>$${tax.toFixed(2)}</span>
                    </div>
                    <div class="summary-divider"></div>
                    <div class="summary-total">
                        <span>Total</span>
                        <span>$${total.toFixed(2)}</span>
                    </div>
                    ${shipping > 0 ? `<p class="free-shipping-note">Add $${(100 - subtotal).toFixed(2)} more for free shipping</p>` : ''}
                    <button class="btn-primary checkout-btn">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>
                        </svg>
                        Checkout
                    </button>
                    <p class="secure-note">Secure checkout powered by Stripe</p>
                </div>
            </div>
        </section>
    `;
}

function renderWishlist() {
    if (state.wishlist.length === 0) {
        return `
            <section class="page-section">
                <button class="back-btn" onclick="goBack()">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
                    </svg>
                    Back
                </button>
                <div class="empty-state">
                    <div class="empty-icon">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
                        </svg>
                    </div>
                    <h3>Your wishlist is empty</h3>
                    <p>Save items you love to your wishlist.</p>
                    <button class="btn-primary btn-large" onclick="navigate('products')">Browse Products</button>
                </div>
            </section>
        `;
    }

    return `
        <section class="page-section">
            <button class="back-btn" onclick="goBack()">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
                </svg>
                Back
            </button>
            
            <div class="page-header">
                <h1>My Wishlist (${state.wishlist.length} items)</h1>
            </div>
            
            <div class="wishlist-grid">
                ${state.wishlist.map(item => `
                    <div class="wishlist-card">
                        <div class="wishlist-card-image" onclick="navigate('product', ${JSON.stringify(item).replace(/"/g, '&quot;')})">
                            <img src="${item.images[0]}" alt="${item.name}">
                            <button class="wishlist-card-remove" onclick="event.stopPropagation(); removeFromWishlist(${item.id})">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                                </svg>
                            </button>
                        </div>
                        <div class="wishlist-card-info">
                            <p class="wishlist-card-category">${item.category}</p>
                            <h3 class="wishlist-card-name" onclick="navigate('product', ${JSON.stringify(item).replace(/"/g, '&quot;')})">${item.name}</h3>
                            <div class="wishlist-card-footer">
                                <span class="wishlist-card-price">$${item.price.toFixed(2)}</span>
                                <button class="add-to-cart-btn ${isInCart(item.id) ? 'added' : ''}" onclick="addToCart(${JSON.stringify(item).replace(/"/g, '&quot;')})">
                                    ${isInCart(item.id) ? `
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <polyline points="20 6 9 17 4 12"/>
                                        </svg>
                                        Added
                                    ` : `
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                                        </svg>
                                        Add
                                    `}
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function renderTestimonials() {
    const testimonials = [
        {
            name: "Alex Turner",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
            role: "Pro Gamer",
            content: "Best place to get gaming accounts. Fast delivery and excellent support. Highly recommended!",
            rating: 5
        },
        {
            name: "Sarah Chen",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
            role: "Streamer",
            content: "Amazing quality products and the customer service is top-notch. Will definitely buy again.",
            rating: 5
        },
        {
            name: "Mike Johnson",
            avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80",
            role: "Esports Coach",
            content: "Trusted source for all gaming needs. Secure transactions and instant delivery every time.",
            rating: 5
        }
    ];

    return `
        <section class="testimonials-section">
            <div class="testimonials-header">
                <h2>What Gamers Say</h2>
                <p>Join thousands of satisfied customers who trust us for their gaming needs</p>
            </div>
            <div class="testimonials-grid">
                ${testimonials.map(t => `
                    <div class="testimonial-card">
                        <div class="quote-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>
                            </svg>
                        </div>
                        <div class="testimonial-rating">
                            ${[...Array(5)].map(() => `
                                <svg viewBox="0 0 24 24">
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                                </svg>
                            `).join('')}
                        </div>
                        <p class="testimonial-content">"${t.content}"</p>
                        <div class="testimonial-author">
                            <img src="${t.avatar}" alt="${t.name}" class="testimonial-avatar">
                            <div>
                                <p class="testimonial-name">${t.name}</p>
                                <p class="testimonial-role">${t.role}</p>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

// Event Handlers
function handleCategory(category) {
    state.selectedCategory = category;
    loadProducts().then(renderCurrentView);
}

function handleSort(sortBy) {
    state.sortBy = sortBy;
    sortProducts();
    renderCurrentView();
}

// Initialize App
async function init() {
    // Load saved user
    const savedUser = localStorage.getItem('nexus_user');
    if (savedUser) {
        state.user = JSON.parse(savedUser);
        updateAuthButton();
    }

    // Load data
    await Promise.all([
        loadCategories(),
        loadProducts(),
        loadCart(),
        loadWishlist()
    ]);

    // Render
    renderCurrentView();
}

// Start the app
init();
