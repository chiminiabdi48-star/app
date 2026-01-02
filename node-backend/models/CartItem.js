const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
    session_id: {
        type: String,
        required: true
    },
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    quantity: {
        type: Number,
        default: 1,
        min: 1
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Compound index for unique cart items per session
cartItemSchema.index({ session_id: 1, product_id: 1 }, { unique: true });

module.exports = mongoose.model('CartItem', cartItemSchema);