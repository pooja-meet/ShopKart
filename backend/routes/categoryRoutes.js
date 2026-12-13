const express = require("express");
const multer = require("multer");

const router = express.Router();

// Controllers
const {
    getMainCategories,
    getSubcategories,
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
    importCategoriesFromExcel
} = require("../controllers/categoryController");

// Admin authentication middleware
const verifyAdminToken = require("../middleware/verifyAdminToken");

// Multer configuration
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-excel"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only Excel files (.xlsx, .xls) are allowed"));
        }
    }
});

// ==================================
// EXCEL IMPORT ROUTE
// ==================================

router.post(
    "/import-excel",
    verifyAdminToken,
    upload.single("file"),
    importCategoriesFromExcel
);

// ==================================
// CATEGORY GET ROUTES
// ==================================

// Get all categories
router.get("/", getAllCategories);

// Get main categories
router.get("/main", getMainCategories);

// Get subcategories by parent category ID
router.get("/:id/subcategories", getSubcategories);

// Get single category
router.get("/:id", getCategoryById);

// ==================================
// CATEGORY ADMIN ROUTES
// ==================================

// Create category
router.post("/", verifyAdminToken, createCategory);

// Update category
router.put("/:id", verifyAdminToken, updateCategory);

// Delete category
router.delete("/:id", verifyAdminToken, deleteCategory);

module.exports = router;
