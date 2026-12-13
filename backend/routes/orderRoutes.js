const express = require("express");
const router = express.Router();

const {
    getMyOrders,
    placeOrder,
    getAllOrders,
    updateOrderStatus,
} = require("../controllers/orderController");

const verifyToken = require("../middleware/verifyToken");
const verifyAdminToken = require("../middleware/verifyAdminToken");

// Customer: Place new order
router.post("/", verifyToken, placeOrder);

// Customer: Get My Orders
router.get("/my-orders", verifyToken, getMyOrders);

// Admin: Get all orders
router.get("/admin/all", verifyAdminToken, getAllOrders);

// Admin: Update order status
router.put("/admin/:id/status", verifyAdminToken, updateOrderStatus);

module.exports = router;
