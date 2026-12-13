const express = require('express');
const { loginAdmin, logoutAdmin, registerUser, loginUser, logoutUser } = require('../controllers/authController');
const verifyAdminToken = require("../middleware/verifyAdminToken");
const verifyToken = require("../middleware/verifyToken");
const User = require('../models/User');
const Admin = require("../models/Admin");

const router = express.Router();

router.post("/admin/login", loginAdmin);

router.post("/admin/logout", logoutAdmin);

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/logout", logoutUser);

router.get("/me", verifyToken, async (req, res) => {
    try {
        res.set("Cache-Control", "no-store");

        const user = await User.findById(req.user.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch user"
        });
    }
});

router.get("/admin/me", verifyAdminToken, async (req, res) => {
    try {
        res.set("Cache-Control", "no-store");

        const admin = await Admin.findById(req.admin.id)
            .select("-password");

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        return res.status(200).json({
            success: true,
            admin
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch admin"
        });
    }
});
module.exports = router;