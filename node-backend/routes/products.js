const express = require('express');
const Product = require('../models/Product');
const { verifyToken, isAdmin } = require('../middleware/auth');
const router = express.Router();

// Get all products (Public)
router.get('/', async (req, res) => {
    try {
        const { category, search } = req.query;
        let query = {};
        
        if (category && category !== 'All') {
            query.category = category;
        }
        
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }
        
        const products = await Product.find(query).sort({ created_at: -1 });
        res.json(products);
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ error: 'خطأ في جلب المنتجات' });
    }
});

// Get single product (Public)
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'المنتج غير موجود' });
        }
        res.json(product);
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({ error: 'خطأ في جلب المنتج' });
    }
});

// Get categories (Public)
router.get('/meta/categories', async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        res.json(['All', ...categories]);
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ error: 'خطأ في جلب الفئات' });
    }
});

// Add product (Admin only)
router.post('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const productData = req.body;
        
        // Validate required fields
        if (!productData.name || !productData.price || !productData.category) {
            return res.status(400).json({ error: 'الاسم والسعر والفئة مطلوبة' });
        }
        
        const product = new Product(productData);
        await product.save();
        
        res.status(201).json({
            success: true,
            message: 'تم إضافة المنتج بنجاح',
            product
        });
    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({ error: 'خطأ في إضافة المنتج' });
    }
});

// Update product (Admin only)
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        
        if (!product) {
            return res.status(404).json({ error: 'المنتج غير موجود' });
        }
        
        res.json({
            success: true,
            message: 'تم تحديث المنتج بنجاح',
            product
        });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ error: 'خطأ في تحديث المنتج' });
    }
});

// Delete product (Admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        
        if (!product) {
            return res.status(404).json({ error: 'المنتج غير موجود' });
        }
        
        res.json({
            success: true,
            message: 'تم حذف المنتج بنجاح'
        });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ error: 'خطأ في حذف المنتج' });
    }
});

module.exports = router;