
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");
const cloudinary = require("../config/cloudinary");

// =====================================
// HELPER: DELETE CLOUDINARY IMAGE
// =====================================
const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary Error:", error.message);
  }
};

// =====================================
// HELPER: VALIDATE CATEGORY
// =====================================
const validateProductCategory = async (categoryId, subcategoryId) => {

  if (!mongoose.isValidObjectId(categoryId)) {
    return {
      valid: false,
      message: "Invalid category ID"
    };
  }

  const category = await Category.findById(categoryId);

  if (!category || !category.isActive) {
    return {
      valid: false,
      message: "Category not found or inactive"
    };
  }

  // Main category must not have a parent
  if (category.parentCategory) {
    return {
      valid: false,
      message: "Please select a main category"
    };
  }

  // Validate subcategory
  if (subcategoryId) {

    if (!mongoose.isValidObjectId(subcategoryId)) {
      return {
        valid: false,
        message: "Invalid subcategory ID"
      };
    }

    const subcategory = await Category.findById(subcategoryId);

    if (!subcategory || !subcategory.isActive) {
      return {
        valid: false,
        message: "Subcategory not found or inactive"
      };
    }

    if (
      !subcategory.parentCategory ||
      subcategory.parentCategory.toString() !== categoryId
    ) {
      return {
        valid: false,
        message: "Subcategory does not belong to selected category"
      };
    }
  }

  return { valid: true };
};


// =====================================
// 1. ADD NEW PRODUCT
// =====================================

const addProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      oldPrice,
      category,
      subcategory,
      description,
      rating,
      stock,
      lowStockThreshold
    } = req.body;

    // Validate required fields
    if (
      !name?.trim() ||
      price === undefined ||
      oldPrice === undefined ||
      !category ||
      !description?.trim()
    ) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "All product fields are required"
      });
    }

    // Validate prices
    if (
      !Number.isFinite(Number(price)) ||
      !Number.isFinite(Number(oldPrice)) ||
      Number(price) < 0 ||
      Number(oldPrice) < Number(price)
    ) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "Please enter valid prices"
      });
    }

    // Validate rating
    const productRating = Number(rating ?? 0);

    if (
      !Number.isFinite(productRating) ||
      productRating < 0 ||
      productRating > 5
    ) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "Rating must be between 0 and 5"
      });
    }

    // Validate stock
    const productStock = Number(stock ?? 0);
    const threshold = Number(lowStockThreshold ?? 5);

    if (
      !Number.isInteger(productStock) ||
      productStock < 0 ||
      !Number.isInteger(threshold) ||
      threshold < 0
    ) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "Stock and low stock threshold must be valid non-negative integers"
      });
    }

    // Check image
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Product image is required"
      });
    }

    // Validate category and subcategory
    const categoryCheck = await validateProductCategory(
      category,
      subcategory
    );

    if (!categoryCheck.valid) {
      await deleteCloudinaryImage(req.file.filename);

      return res.status(400).json({
        success: false,
        message: categoryCheck.message
      });
    }

    // Create product
    const product = await Product.create({
      name: name.trim(),
      price: Number(price),
      oldPrice: Number(oldPrice),
      category,
      subcategory: subcategory || null,
      description: description.trim(),

      image: {
        url: req.file.path,
        publicId: req.file.filename
      },

      rating: productRating,
      stock: productStock,
      lowStockThreshold: threshold
    });

    const populatedProduct = await Product.findById(product._id)
      .populate("category", "name slug image")
      .populate("subcategory", "name slug image");

    return res.status(201).json({
      success: true,
      message: "Product added successfully!",
      product: populatedProduct
    });

  } catch (error) {
    if (req.file?.filename) {
      await deleteCloudinaryImage(req.file.filename);
    }

    console.error("Add Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add product"
    });
  }
};

// =====================================
// GET ACTIVE PRODUCTS (CUSTOMER)
// =====================================
const getProducts = async (req, res) => {
  try {
    const { category, subcategory } = req.query;

    // Only active products
    const filter = {
      isActive: true
    };

    if (category) {
      if (!mongoose.isValidObjectId(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID"
        });
      }

      filter.category = category;
    }

    if (subcategory) {
      if (!mongoose.isValidObjectId(subcategory)) {
        return res.status(400).json({
          success: false,
          message: "Invalid subcategory ID"
        });
      }

      filter.subcategory = subcategory;
    }

    const products = await Product.find(filter)
      .populate("category", "name slug image")
      .populate("subcategory", "name slug image")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    console.error("Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
};

const getAllAdminProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name slug image")
      .populate("subcategory", "name slug image")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    console.error("Admin Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
};

// =====================================
// 3. GET SINGLE PRODUCT
// =====================================
const getSingleProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(id)
      .populate("category", "name slug image")
      .populate("subcategory", "name slug image");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    return res.status(200).json({
      success: true,
      product
    });

  } catch (error) {
    console.error("Get Single Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product"
    });
  }
};

const updateProductStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false"
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    product.isActive = isActive;
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product status updated successfully",
      product
    });

  } catch (error) {
    console.error("Update Product Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product status"
    });
  }
};

// =====================================
// 4. DELETE PRODUCT
// =====================================
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    await Product.findByIdAndDelete(id);

    await deleteCloudinaryImage(product.image?.publicId);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully!"
    });

  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product"
    });
  }
};


// =====================================
// 5. UPDATE PRODUCT
// =====================================
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      price,
      oldPrice,
      category,
      subcategory,
      description,
      rating,
      stock,
      lowStockThreshold
    } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    // Validate fields
    if (
      !name?.trim() ||
      price === undefined ||
      oldPrice === undefined ||
      !category ||
      !description?.trim()
    ) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "All product fields are required"
      });
    }

    // Validate prices
    if (
      !Number.isFinite(Number(price)) ||
      !Number.isFinite(Number(oldPrice)) ||
      Number(price) < 0 ||
      Number(oldPrice) < 0
    ) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "Please enter valid prices"
      });
    }
    const productRating = Number(rating ?? 0);
    const productStock = Number(stock ?? 0);
    const threshold = Number(lowStockThreshold ?? 5);

    if (
      !Number.isFinite(productRating) ||
      productRating < 0 ||
      productRating > 5
    ) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "Rating must be between 0 and 5"
      });
    }

    if (
      !Number.isInteger(productStock) ||
      productStock < 0 ||
      !Number.isInteger(threshold) ||
      threshold < 0
    ) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "Stock and threshold must be non-negative integers"
      });
    }
    const product = await Product.findById(id);

    if (!product) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Validate category
    const categoryCheck = await validateProductCategory(
      category,
      subcategory
    );

    if (!categoryCheck.valid) {
      if (req.file?.filename) {
        await deleteCloudinaryImage(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: categoryCheck.message
      });
    }

    const oldPublicId = product.image?.publicId;

    // Update product fields
    product.name = name.trim();
    product.price = Number(price);
    product.oldPrice = Number(oldPrice);
    product.category = category;
    product.subcategory = subcategory || null;
    product.description = description.trim();
    product.rating = productRating;
    product.stock = productStock;
    product.lowStockThreshold = threshold;

    // Update image if uploaded
    if (req.file) {
      product.image = {
        url: req.file.path,
        publicId: req.file.filename
      };
    }

    const updatedProduct = await product.save();

    // Delete old image after successful update
    if (req.file && oldPublicId) {
      await deleteCloudinaryImage(oldPublicId);
    }

    const populatedProduct = await Product.findById(updatedProduct._id)
      .populate("category", "name slug image")
      .populate("subcategory", "name slug image");

    return res.status(200).json({
      success: true,
      message: "Product updated successfully!",
      product: populatedProduct
    });

  } catch (error) {
    if (req.file?.filename) {
      await deleteCloudinaryImage(req.file.filename);
    }

    console.error("Update Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product"
    });
  }
};

// =====================================
// UPDATE PRODUCT STOCK
// =====================================
const updateProductStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock, lowStockThreshold } = req.body;

    // Validate Product ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    // Validate stock
    if (
      stock === undefined ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative integer"
      });
    }

    // Find Product
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    product.stock = Number(stock);

    // Update threshold only if provided
    if (lowStockThreshold !== undefined) {
      if (
        !Number.isInteger(Number(lowStockThreshold)) ||
        Number(lowStockThreshold) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Low stock threshold must be a non-negative integer"
        });
      }

      product.lowStockThreshold = Number(lowStockThreshold);
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product stock updated successfully",
      product
    });

  } catch (error) {
    console.error("Update Product Stock Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product stock"
    });
  }
};

module.exports = {
  addProduct,
  getProducts,
  getAllAdminProducts,
  getSingleProduct,
  deleteProduct,
  updateProduct,
  updateProductStatus,
  updateProductStock
};
