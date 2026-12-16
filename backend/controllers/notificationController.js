
const Notification = require("../models/Notification");

// 1. Get All Notifications
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find()
            .sort({ createdAt: -1 })
            .limit(50)
            .populate("relatedOrder", "totalAmount orderStatus");

        return res.status(200).json({
            success: true,
            notifications
        });

    } catch (error) {
        console.error("Get Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notifications"
        });
    }
};

// 2. Get Unread Count
const getUnreadCount = async (req, res) => {
    try {
        const count = await Notification.countDocuments({
            isRead: false
        });

        return res.status(200).json({
            success: true,
            count
        });

    } catch (error) {
        console.error("Unread Count Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch unread count"
        });
    }
};

// 3. Mark Single Notification as Read
const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { new: true, runValidators: true }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        console.error("Mark Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notification"
        });
    }
};

// 4. Mark All Notifications as Read
const markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { isRead: false },
            { $set: { isRead: true } }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        });

    } catch (error) {
        console.error("Mark All Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notifications"
        });
    }
};

// 5. Delete Notification
const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findByIdAndDelete(
            req.params.id
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully"
        });

    } catch (error) {
        console.error("Delete Notification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete notification"
        });
    }
};

module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
};
