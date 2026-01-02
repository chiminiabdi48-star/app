const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        enum: ['Gaming Accounts', 'Hardware', 'Peripherals', 'Subscriptions']
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    original_price: {
        type: Number,
        default: null
    },
    description: {
        type: String,
        required: true
    },
    images: [{
        type: String,
        required: true
    }],
    features: [{
        type: String
    }],
    badge: {
        type: String,
        enum: ['Best Seller', 'Hot', 'Popular', 'Premium', 'New', 'Deal', 'Value', null],
        default: null
    },
    rating: {
        type: Number,
        default: 4.5,
        min: 0,
        max: 5
    },
    reviews: {
        type: Number,
        default: 0
    },
    in_stock: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('Product', productSchema);