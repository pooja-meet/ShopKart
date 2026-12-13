const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    try {
        const token = req.cookies?.token;       //browser se cookie mein aaya JWT token read karta hai.

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        const decoded = jwt.verify(           //token ki validity aur expiry check karta hai.
            token,
            process.env.JWT_SECRET
        );
        if (decoded.role !== "user") {
            return res.status(403).json({
                success: false,
                message: "Customer access only"
            });
        }
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = verifyToken;