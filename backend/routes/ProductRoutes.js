const express = require("express");
const upload = require("../middleware/upload");
const router = express.Router();
const verifyAdminToken = require("../middleware/verifyAdminToken");
const {
  addProduct,
  getProducts,
  getSingleProduct,
  deleteProduct,
  updateProduct,
  updateProductStatus,
  updateProductStock
} = require("../controllers/productController");

// Add product with image
router.post("/", verifyAdminToken, upload.single("image"), addProduct);

// GET active product
router.get("/", getProducts);

// Update product status
router.patch("/:id/status", verifyAdminToken, updateProductStatus);

// Get all products
router.get("/admin/all", verifyAdminToken, getProducts);

router.patch("/:id/stock", verifyAdminToken, updateProductStock);

// Get single product
router.get("/:id", getSingleProduct);

// Update product with optional new image
router.put("/:id", verifyAdminToken, upload.single("image"), updateProduct);

// Delete product
router.delete("/:id", verifyAdminToken, deleteProduct);

module.exports = router;
