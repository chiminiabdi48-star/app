const express = require('express');
const Order = require('../models/Order');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const { verifyToken, isAdmin } = require('../middleware/auth');
const router = express.Router();

// Create order (Public)
router.post('/', async (req, res) => {
    try {
        const { session_id, customer, items, payment_method } = req.body;
        
        // Validate required fields
        if (!customer || !items || !payment_method) {
            return res.status(400).json({ error: 'البيانات غير مكتملة' });
        }
        
        if (!customer.name || !customer.email || !customer.phone || !customer.address || !customer.city) {
            return res.status(400).json({ error: 'بيانات العميل غير مكتملة' });
        }
        
        if (items.length === 0) {
            return res.status(400).json({ error: 'السلة فارغة' });
        }
        
        // Calculate totals
        let subtotal = 0;
        const orderItems = [];
        
        for (const item of items) {
            const product = await Product.findById(item.product_id);
            if (product) {
                subtotal += product.price * item.quantity;
                orderItems.push({
                    product_id: product._id,
                    name: product.name,
                    price: product.price,
                    quantity: item.quantity,
                    image: product.images[0]
                });
            }
        }
        
        const shipping = subtotal >= 100 ? 0 : 9.99;
        const tax = subtotal * 0.08;
        const total = subtotal + shipping + tax;
        
        // Create order
        const order = new Order({
            session_id,
            customer,
            items: orderItems,
            subtotal,
            shipping,
            tax,
            total,
            payment_method,
            payment_status: payment_method === 'cash_on_delivery' ? 'pending' : 'pending',
            order_status: 'pending'
        });
        
        await order.save();
        
        // Clear cart after successful order
        if (session_id) {
            await CartItem.deleteMany({ session_id });
        }
        
        res.status(201).json({
            success: true,
            message: 'تم إنشاء الطلب بنجاح',
            order: {
                order_number: order.order_number,
                total: order.total,
                status: order.order_status
            }
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ error: 'خطأ في إنشاء الطلب' });
    }
});

// Get order by number (Public)
router.get('/track/:orderNumber', async (req, res) => {
    try {
        const order = await Order.findOne({ order_number: req.params.orderNumber });
        
        if (!order) {
            return res.status(404).json({ error: 'الطلب غير موجود' });
        }
        
        res.json(order);
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ error: 'خطأ في جلب الطلب' });
    }
});

// Get all orders (Admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const { status, payment_status, page = 1, limit = 20 } = req.query;
        let query = {};
        
        if (status) query.order_status = status;
        if (payment_status) query.payment_status = payment_status;
        
        const orders = await Order.find(query)
            .sort({ created_at: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));
        
        const total = await Order.countDocuments(query);
        
        res.json({
            orders,
            pagination: {
                current_page: parseInt(page),
                total_pages: Math.ceil(total / limit),
                total_orders: total
            }
        });
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ error: 'خطأ في جلب الطلبات' });
    }
});

// Get order stats (Admin only)
router.get('/stats/summary', verifyToken, isAdmin, async (req, res) => {
    try {
        const totalOrders = await Order.countDocuments();
        const pendingOrders = await Order.countDocuments({ order_status: 'pending' });
        const completedOrders = await Order.countDocuments({ order_status: 'delivered' });
        
        const revenueResult = await Order.aggregate([
            { $match: { payment_status: 'paid' } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        const totalRevenue = revenueResult[0]?.total || 0;
        
        res.json({
            total_orders: totalOrders,
            pending_orders: pendingOrders,
            completed_orders: completedOrders,
            total_revenue: totalRevenue
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
    }
});

// Update order status (Admin only)
router.put('/:id/status', verifyToken, isAdmin, async (req, res) => {
    try {
        const { order_status, payment_status } = req.body;
        
        const updateData = {};
        if (order_status) updateData.order_status = order_status;
        if (payment_status) updateData.payment_status = payment_status;
        
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );
        
        if (!order) {
            return res.status(404).json({ error: 'الطلب غير موجود' });
        }
        
        res.json({
            success: true,
            message: 'تم تحديث حالة الطلب',
            order
        });
    } catch (error) {
        console.error('Update order error:', error);
        res.status(500).json({ error: 'خطأ في تحديث الطلب' });
    }
});

// Get single order (Admin only)
router.get('/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        
        if (!order) {
            return res.status(404).json({ error: 'الطلب غير موجود' });
        }
        
        res.json(order);
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ error: 'خطأ في جلب الطلب' });
    }
});

module.exports = router;