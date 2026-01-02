const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use('/static', express.static(path.join(__dirname, '../backend/static')));

// MongoDB Connection
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'nexusstore';

mongoose.connect(`${MONGO_URL}/${DB_NAME}`)
    .then(() => console.log('MongoDB Connected Successfully'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Import Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');
const orderRoutes = require('./routes/orders');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);

// Categories endpoint
app.get('/api/categories', async (req, res) => {
    try {
        const Product = require('./models/Product');
        const categories = await Product.distinct('category');
        res.json(['All', ...categories]);
    } catch (error) {
        res.json(['All', 'Gaming Accounts', 'Hardware', 'Peripherals', 'Subscriptions']);
    }
});

// API Root
app.get('/api', (req, res) => {
    res.json({ message: 'NexusStore API - Node.js + Express + MongoDB' });
});

// Serve main pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../backend/static/index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../backend/static/login.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../backend/static/admin.html'));
});

// Catch-all for static files
app.get('*', (req, res) => {
    const filePath = path.join(__dirname, '../backend/static', req.path);
    res.sendFile(filePath, (err) => {
        if (err) {
            res.sendFile(path.join(__dirname, '../backend/static/index.html'));
        }
    });
});

// Start server
const PORT = process.env.PORT || 8001;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
});