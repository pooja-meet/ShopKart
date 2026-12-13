
const express = require("express");
const router = express.Router();

const verifyAdminToken = require("../middleware/verifyAdminToken");

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

router.get("/stats", verifyAdminToken, async (req, res) => {
    try {
        res.set("Cache-Control", "no-store");

        // Last 6 months, including current month
        const now = new Date();
        const sixMonthsAgo = new Date(
            now.getFullYear(),
            now.getMonth() - 5,
            1
        );

        const [
            totalProducts,
            totalOrders,
            totalUsers,
            salesResult,
            monthlySalesResult,
            orderStatusResult
        ] = await Promise.all([

            Product.countDocuments(),

            Order.countDocuments(),

            User.countDocuments({ role: "user" }),

            // Total delivered sales
            Order.aggregate([
                {
                    $match: {
                        orderStatus: "Delivered"
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalSales: {
                            $sum: "$totalAmount"
                        }
                    }
                }
            ]),

            // Monthly delivered sales for last 6 months
            Order.aggregate([
                {
                    $match: {
                        orderStatus: "Delivered",
                        createdAt: { $gte: sixMonthsAgo }
                    }
                },
                {
                    $group: {
                        _id: {
                            year: { $year: "$createdAt" },
                            month: { $month: "$createdAt" }
                        },
                        sales: { $sum: "$totalAmount" }
                    }
                },
                {
                    $sort: {
                        "_id.year": 1,
                        "_id.month": 1
                    }
                }
            ]),

            // Order status distribution
            Order.aggregate([
                {
                    $group: {
                        _id: "$orderStatus",
                        count: { $sum: 1 }
                    }
                },
                {
                    $sort: { count: -1 }
                }
            ])
        ]);

        // Fill months with zero sales where no orders exist
        const monthlySales = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date(
                now.getFullYear(),
                now.getMonth() - i,
                1
            );

            const year = date.getFullYear();
            const month = date.getMonth() + 1;

            const found = monthlySalesResult.find(
                (item) =>
                    item._id.year === year &&
                    item._id.month === month
            );

            monthlySales.push({
                month: date.toLocaleString("en-IN", {
                    month: "short"
                }),
                sales: found?.sales || 0
            });
        }

        const orderStatus = orderStatusResult.map((item) => ({
            status: item._id,
            orders: item.count
        }));

        return res.status(200).json({
            success: true,
            stats: {
                totalProducts,
                totalOrders,
                totalUsers,
                totalSales: salesResult[0]?.totalSales || 0
            },
            charts: {
                monthlySales,
                orderStatus
            }
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics"
        });
    }
});

module.exports = router;
