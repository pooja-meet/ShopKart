const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Notification = require("../models/Notification");

// Helper: Create HTTP errors
const createError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// 1. Customer: Place Order

const placeOrder = async (req, res) => {
    let session;

    try {
        const { items, shippingAddress, paymentMethod } = req.body;

        // Authentication check
        if (!req.user?.id || !mongoose.isValidObjectId(req.user.id)) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        // Validate items
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty"
            });
        }

        if (items.length > 50) {
            return res.status(400).json({
                success: false,
                message: "Too many products in one order"
            });
        }

        // COD only
        if (paymentMethod && paymentMethod !== "COD") {
            return res.status(400).json({
                success: false,
                message: "Only Cash on Delivery is available"
            });
        }

        // Validate shipping address
        const requiredFields = [
            "name", "phone", "address",
            "city", "state", "pincode"
        ];

        if (
            !shippingAddress ||
            typeof shippingAddress !== "object" ||
            requiredFields.some(
                (field) =>
                    typeof shippingAddress[field] !== "string" ||
                    !shippingAddress[field].trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a complete shipping address"
            });
        }

        // Combine duplicate product IDs
        const quantityMap = new Map();

        for (const item of items) {
            if (
                !item.product ||
                !mongoose.isValidObjectId(item.product) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product ID or quantity"
                });
            }

            const productId = String(item.product);

            const newQuantity =
                (quantityMap.get(productId) || 0) + item.quantity;

            if (newQuantity > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Maximum order quantity exceeded"
                });
            }

            quantityMap.set(productId, newQuantity);
        }

        // Start transaction
        session = await mongoose.startSession();

        let createdOrder;

        await session.withTransaction(async () => {

            const products = await Product.find({
                _id: { $in: [...quantityMap.keys()] },
                isActive: true
            }).session(session);

            if (products.length !== quantityMap.size) {
                throw createError(
                    404,
                    "One or more products are unavailable"
                );
            }

            const orderItems = [];
            let subtotal = 0;

            // Check stock and reduce inventory
            for (const product of products) {
                const quantity = quantityMap.get(
                    String(product._id)
                );

                if (product.stock < quantity) {
                    throw createError(
                        409,
                        `${product.name} has only ${product.stock} items available`
                    );
                }

                const stockUpdate = await Product.updateOne(
                    {
                        _id: product._id,
                        isActive: true,
                        stock: { $gte: quantity }
                    },
                    {
                        $inc: { stock: -quantity }
                    },
                    { session }
                );

                if (stockUpdate.modifiedCount !== 1) {
                    throw createError(
                        409,
                        `Insufficient stock for ${product.name}`
                    );
                }

                subtotal += product.price * quantity;

                orderItems.push({
                    product: product._id,
                    name: product.name,
                    image: product.image?.url || "",
                    price: product.price,
                    quantity
                });
            }

            const deliveryCharge = subtotal > 2000 ? 40 : 0;
            const totalAmount = subtotal + deliveryCharge;

            // Create order
            const [order] = await Order.create(
                [{
                    user: req.user.id,
                    items: orderItems,
                    subtotal,
                    deliveryCharge,
                    totalAmount,
                    shippingAddress: {
                        name: shippingAddress.name.trim(),
                        phone: shippingAddress.phone.trim(),
                        address: shippingAddress.address.trim(),
                        city: shippingAddress.city.trim(),
                        state: shippingAddress.state.trim(),
                        pincode: shippingAddress.pincode.trim()
                    },
                    paymentMethod: "COD",
                    paymentStatus: "Pending",
                    orderStatus: "Pending"
                }],
                { session }
            );

            // Create admin notification
            await Notification.create(
                [{
                    title: "New Order Received",
                    message: `${shippingAddress.name.trim()} placed a new order of ₹${totalAmount.toLocaleString("en-IN")}.`,
                    type: "order",
                    relatedOrder: order._id,
                    link: "/admin/orders"
                }],
                { session }
            );

            createdOrder = order;
        });

        // Send response AFTER transaction succeeds
        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order: createdOrder
        });

    } catch (error) {
        console.error("Place Order Error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to place order"
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

// 2. Admin: Get All Orders
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            orders
        });

    } catch (error) {
        console.error("Get All Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. Admin: Update Order Status


const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Out for Delivery",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        // Check whether status is already updated
        const sameStatus = order.orderStatus === status;

        // Allow payment correction for already delivered COD orders
        const needsPaymentUpdate =
            status === "Delivered" &&
            order.paymentMethod === "COD" &&
            order.paymentStatus !== "Paid";

        if (sameStatus && !needsPaymentUpdate) {
            return res.status(200).json({
                success: true,
                message: "Order status is already updated",
                order
            });
        }
        // Add initial Pending status for older orders
        if (!order.statusHistory || order.statusHistory.length === 0) {
            order.statusHistory = [{
                status: order.orderStatus,
                updatedAt: order.createdAt || new Date()
            }];
        }

        // Update current status
        order.orderStatus = status;

        // Automatically update COD payment when delivered
        if (
            status === "Delivered" &&
            order.paymentMethod === "COD"
        ) {
            order.paymentStatus = "Paid";
        }

        // Add status history only when status changes
        if (!sameStatus) {
            order.statusHistory.push({
                status,
                updatedAt: new Date()
            });
        }
        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order
        });

    } catch (error) {
        console.error("Update Order Status Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 4. Customer: Get My Orders
const getMyOrders = async (req, res) => {
    try {
        const userId = req.user.id;

        const orders = await Order.find({
            user: userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            orders
        });

    } catch (error) {
        console.error("Get My Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your orders"
        });
    }
};
module.exports = {
    getMyOrders,
    placeOrder,
    getAllOrders,
    updateOrderStatus
};
