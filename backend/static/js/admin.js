// Admin Panel JavaScript

// Check authentication
if (localStorage.getItem('adminLoggedIn') !== 'true') {
    window.location.href = '/static/login.html';
}

// Products storage key
const PRODUCTS_KEY = 'nexus_admin_products';
let deleteProductId = null;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadDashboard();
    loadProducts();
    setupImagePreview();
});

// Sidebar toggle
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

// Logout
function logout() {
    localStorage.removeItem('adminLoggedIn');
    window.location.href = '/static/login.html';
}

// Show section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.nav-item')?.classList.add('active');
    
    // Update page title
    const titles = {
        'dashboard': 'لوحة القيادة',
        'products': 'المنتجات',
        'add-product': 'إضافة منتج'
    };
    document.getElementById('pageTitle').textContent = titles[sectionId] || 'لوحة القيادة';
    
    // Close sidebar on mobile
    if (window.innerWidth <= 1024) {
        document.getElementById('sidebar').classList.remove('active');
    }
    
    // Reset form if going to add-product
    if (sectionId === 'add-product') {
        resetForm();
    }
}

// Get products from localStorage
function getProducts() {
    const products = localStorage.getItem(PRODUCTS_KEY);
    return products ? JSON.parse(products) : [];
}

// Save products to localStorage
function saveProducts(products) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

// Load dashboard
function loadDashboard() {
    const products = getProducts();
    
    // Update stats
    document.getElementById('totalProducts').textContent = products.length;
    
    const categories = [...new Set(products.map(p => p.category))];
    document.getElementById('totalCategories').textContent = categories.length;
    
    const totalValue = products.reduce((sum, p) => sum + parseFloat(p.price), 0);
    document.getElementById('totalValue').textContent = '$' + totalValue.toFixed(2);
    
    // Load recent products
    const recentProducts = products.slice(-5).reverse();
    const tbody = document.getElementById('recentProductsTable');
    
    if (recentProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    لا توجد منتجات بعد
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = recentProducts.map(product => `
        <tr>
            <td><img src="${product.images[0]}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/48'"></td>
            <td>${product.name}</td>
            <td>${translateCategory(product.category)}</td>
            <td>$${parseFloat(product.price).toFixed(2)}</td>
            <td>${formatDate(product.created_at)}</td>
        </tr>
    `).join('');
}

// Load products grid
function loadProducts() {
    const products = getProducts();
    const grid = document.getElementById('productsGrid');
    
    if (products.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="m7.5 4.27 9 5.15"/>
                    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
                </svg>
                <h3>لا توجد منتجات</h3>
                <p>قم بإضافة منتج جديد للبدء</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = products.map(product => `
        <div class="product-admin-card">
            <div class="product-admin-image">
                <img src="${product.images[0]}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x200'">
                ${product.badge ? `<span class="product-admin-badge">${translateBadge(product.badge)}</span>` : ''}
            </div>
            <div class="product-admin-info">
                <p class="product-admin-category">${translateCategory(product.category)}</p>
                <h3 class="product-admin-name">${product.name}</h3>
                <p class="product-admin-price">$${parseFloat(product.price).toFixed(2)}</p>
                <div class="product-admin-actions">
                    <button class="btn-edit" onclick="editProduct(${product.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                        </svg>
                        تعديل
                    </button>
                    <button class="btn-delete" onclick="showDeleteModal(${product.id})">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18"/>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                        </svg>
                        حذف
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Save product (add/edit)
function saveProduct(event) {
    event.preventDefault();
    
    const productId = document.getElementById('productId').value;
    const products = getProducts();
    
    const productData = {
        id: productId ? parseInt(productId) : Date.now(),
        name: document.getElementById('productName').value,
        price: parseFloat(document.getElementById('productPrice').value),
        original_price: parseFloat(document.getElementById('productOriginalPrice').value) || null,
        category: document.getElementById('productCategory').value,
        images: [document.getElementById('productImage').value],
        description: document.getElementById('productDescription').value,
        badge: document.getElementById('productBadge').value || null,
        rating: parseFloat(document.getElementById('productRating').value) || 4.5,
        reviews: Math.floor(Math.random() * 500) + 50,
        features: document.getElementById('productFeatures').value
            ? document.getElementById('productFeatures').value.split(',').map(f => f.trim())
            : [],
        in_stock: 1,
        created_at: productId 
            ? products.find(p => p.id === parseInt(productId))?.created_at 
            : new Date().toISOString()
    };
    
    if (productId) {
        // Edit existing product
        const index = products.findIndex(p => p.id === parseInt(productId));
        if (index !== -1) {
            products[index] = productData;
        }
    } else {
        // Add new product
        products.push(productData);
    }
    
    saveProducts(products);
    
    // Show success message
    alert(productId ? 'تم تحديث المنتج بنجاح!' : 'تم إضافة المنتج بنجاح!');
    
    // Reset form and go to products
    resetForm();
    loadDashboard();
    loadProducts();
    
    // Show products section
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('products').classList.add('active');
    document.getElementById('pageTitle').textContent = 'المنتجات';
}

// Edit product
function editProduct(productId) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productOriginalPrice').value = product.original_price || '';
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productImage').value = product.images[0];
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productBadge').value = product.badge || '';
    document.getElementById('productRating').value = product.rating || 4.5;
    document.getElementById('productFeatures').value = product.features ? product.features.join(', ') : '';
    
    // Update image preview
    updateImagePreview(product.images[0]);
    
    // Update form title
    document.getElementById('formTitle').textContent = 'تعديل المنتج';
    document.getElementById('submitBtnText').textContent = 'تحديث المنتج';
    
    // Show add-product section
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('add-product').classList.add('active');
    document.getElementById('pageTitle').textContent = 'تعديل المنتج';
}

// Reset form
function resetForm() {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('imagePreview').innerHTML = '';
    document.getElementById('formTitle').textContent = 'إضافة منتج جديد';
    document.getElementById('submitBtnText').textContent = 'حفظ المنتج';
}

// Delete product
function showDeleteModal(productId) {
    deleteProductId = productId;
    document.getElementById('deleteModal').classList.add('active');
}

function closeDeleteModal() {
    deleteProductId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

function confirmDelete() {
    if (deleteProductId) {
        let products = getProducts();
        products = products.filter(p => p.id !== deleteProductId);
        saveProducts(products);
        
        loadDashboard();
        loadProducts();
        closeDeleteModal();
    }
}

// Image preview
function setupImagePreview() {
    const imageInput = document.getElementById('productImage');
    imageInput.addEventListener('input', function() {
        updateImagePreview(this.value);
    });
}

function updateImagePreview(url) {
    const preview = document.getElementById('imagePreview');
    if (url) {
        preview.innerHTML = `<img src="${url}" alt="معاينة" onerror="this.parentElement.innerHTML='<p style=color:var(--rose-400)>رابط الصورة غير صالح</p>'">`;
    } else {
        preview.innerHTML = '';
    }
}

// Helper functions
function translateCategory(category) {
    const translations = {
        'Gaming Accounts': 'حسابات الألعاب',
        'Hardware': 'الأجهزة',
        'Peripherals': 'الملحقات',
        'Subscriptions': 'الاشتراكات'
    };
    return translations[category] || category;
}

function translateBadge(badge) {
    const translations = {
        'Best Seller': 'الأكثر مبيعاً',
        'Hot': 'رائج',
        'Popular': 'شائع',
        'Premium': 'مميز',
        'New': 'جديد',
        'Deal': 'عرض',
        'Value': 'قيمة'
    };
    return translations[badge] || badge;
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}