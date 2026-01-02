const mongoose = require('mongoose');

const wishlistItemSchema = new mongoose.Schema({
    session_id: {
        type: String,
        required: true
    },
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Compound index for unique wishlist items per session
wishlistItemSchema.index({ session_id: 1, product_id: 1 }, { unique: true });

module.exports = mongoose.model('WishlistItem', wishlistItemSchema);