const express = require('express');
const WishlistItem = require('../models/WishlistItem');
const Product = require('../models/Product');
const router = express.Router();

// Get wishlist items
router.get('/:sessionId', async (req, res) => {
    try {
        const wishlistItems = await WishlistItem.find({ session_id: req.params.sessionId })
            .populate('product_id');
        
        const items = wishlistItems
            .filter(item => item.product_id)
            .map(item => ({
                wishlist_id: item._id,
                product: item.product_id
            }));
        
        res.json(items);
    } catch (error) {
        console.error('Get wishlist error:', error);
        res.status(500).json({ error: 'خطأ في جلب قائمة الرغبات' });
    }
});

// Add to wishlist
router.post('/:sessionId', async (req, res) => {
    try {
        const { product_id } = req.body;
        
        // Check if product exists
        const product = await Product.findById(product_id);
        if (!product) {
            return res.status(404).json({ error: 'المنتج غير موجود' });
        }
        
        // Check if already in wishlist
        const existing = await WishlistItem.findOne({
            session_id: req.params.sessionId,
            product_id
        });
        
        if (existing) {
            return res.json({ success: true, message: 'المنتج موجود بالفعل في قائمة الرغبات' });
        }
        
        const wishlistItem = new WishlistItem({
            session_id: req.params.sessionId,
            product_id
        });
        await wishlistItem.save();
        
        res.json({ success: true, message: 'تمت الإضافة لقائمة الرغبات' });
    } catch (error) {
        console.error('Add to wishlist error:', error);
        res.status(500).json({ error: 'خطأ في الإضافة لقائمة الرغبات' });
    }
});

// Remove from wishlist
router.delete('/:sessionId/:productId', async (req, res) => {
    try {
        await WishlistItem.findOneAndDelete({
            session_id: req.params.sessionId,
            product_id: req.params.productId
        });
        
        res.json({ success: true, message: 'تم الحذف من قائمة الرغبات' });
    } catch (error) {
        console.error('Remove from wishlist error:', error);
        res.status(500).json({ error: 'خطأ في الحذف من قائمة الرغبات' });
    }
});

module.exports = router;