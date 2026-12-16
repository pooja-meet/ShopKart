
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: ["order", "stock", "user", "cancelled"],
            required: true
        },

        isRead: {
            type: Boolean,
            default: false
        },

        relatedOrder: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            default: null
        },

        link: {
            type: String,
            default: "/admin/orders"
        }
    },
    { timestamps: true }
);

notificationSchema.index({ isRead: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
