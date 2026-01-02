const express = require('express');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const router = express.Router();

// Get cart items
router.get('/:sessionId', async (req, res) => {
    try {
        const cartItems = await CartItem.find({ session_id: req.params.sessionId })
            .populate('product_id');
        
        const items = cartItems
            .filter(item => item.product_id) // Filter out items with deleted products
            .map(item => ({
                cart_id: item._id,
                quantity: item.quantity,
                product: item.product_id
            }));
        
        res.json(items);
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ error: 'خطأ في جلب السلة' });
    }
});

// Add to cart
router.post('/:sessionId', async (req, res) => {
    try {
        const { product_id, quantity = 1 } = req.body;
        
        // Check if product exists
        const product = await Product.findById(product_id);
        if (!product) {
            return res.status(404).json({ error: 'المنتج غير موجود' });
        }
        
        // Check if already in cart
        let cartItem = await CartItem.findOne({
            session_id: req.params.sessionId,
            product_id
        });
        
        if (cartItem) {
            // Update quantity
            cartItem.quantity += quantity;
            await cartItem.save();
        } else {
            // Create new cart item
            cartItem = new CartItem({
                session_id: req.params.sessionId,
                product_id,
                quantity
            });
            await cartItem.save();
        }
        
        res.json({ success: true, message: 'تمت الإضافة للسلة' });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ error: 'خطأ في الإضافة للسلة' });
    }
});

// Update cart item quantity
router.put('/:sessionId/:productId', async (req, res) => {
    try {
        const { quantity } = req.body;
        
        if (quantity <= 0) {
            await CartItem.findOneAndDelete({
                session_id: req.params.sessionId,
                product_id: req.params.productId
            });
        } else {
            await CartItem.findOneAndUpdate(
                {
                    session_id: req.params.sessionId,
                    product_id: req.params.productId
                },
                { quantity },
                { new: true }
            );
        }
        
        res.json({ success: true, message: 'تم تحديث السلة' });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({ error: 'خطأ في تحديث السلة' });
    }
});

// Remove from cart
router.delete('/:sessionId/:productId', async (req, res) => {
    try {
        await CartItem.findOneAndDelete({
            session_id: req.params.sessionId,
            product_id: req.params.productId
        });
        
        res.json({ success: true, message: 'تم الحذف من السلة' });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ error: 'خطأ في الحذف من السلة' });
    }
});

// Clear cart
router.delete('/:sessionId', async (req, res) => {
    try {
        await CartItem.deleteMany({ session_id: req.params.sessionId });
        res.json({ success: true, message: 'تم إفراغ السلة' });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ error: 'خطأ في إفراغ السلة' });
    }
});

module.exports = router;