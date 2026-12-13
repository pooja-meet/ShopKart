const mongoose = require("mongoose");
const XLSX = require("xlsx");

const Category = require("../models/Category");
const Product = require("../models/Product");

// =====================================
// HELPER: GENERATE SLUG
// =====================================

const generateSlug = (name) => {
    return name
        .trim()
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
};

// =====================================
// 1. CREATE CATEGORY
// =====================================

const createCategory = async (req, res) => {
    try {
        const { name, parentCategory, isActive, order } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        const slug = generateSlug(name);

        if (!slug) {
            return res.status(400).json({
                success: false,
                message: "Invalid category name"
            });
        }

        const existingCategory = await Category.findOne({ slug });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        if (parentCategory) {
            if (!mongoose.Types.ObjectId.isValid(parentCategory)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid parent category ID"
                });
            }

            const parent = await Category.findById(parentCategory);

            if (!parent) {
                return res.status(404).json({
                    success: false,
                    message: "Parent category not found"
                });
            }
        }

        const category = await Category.create({
            name: name.trim(),
            slug,
            image: {
                url: req.body.image?.url || "",
                publicId: req.body.image?.publicId || ""
            },
            parentCategory: parentCategory || null,
            isActive: isActive ?? true,
            order: Number(order) || 0
        });

        return res.status(201).json({
            success: true,
            message: "Category created successfully",
            category
        });

    } catch (error) {
        console.error("Create Category Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create category"
        });
    }
};

// =====================================
// 2. GET ALL CATEGORIES
// =====================================

const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find()
            .populate("parentCategory", "name slug")
            .sort({ order: 1, name: 1 });
        // .isActive({ true});

        return res.status(200).json({
            success: true,
            count: categories.length,
            categories
        });

    } catch (error) {
        console.error("Get Categories Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch categories"
        });
    }
};

// =====================================
// 3. GET ACTIVE MAIN CATEGORIES
// =====================================

const getMainCategories = async (req, res) => {
    try {
        const categories = await Category.find({
            parentCategory: null,
            isActive: true
        }).sort({ order: 1, name: 1 });

        return res.status(200).json({
            success: true,
            count: categories.length,
            categories
        });

    } catch (error) {
        console.error("Get Main Categories Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch main categories"
        });
    }
};

// =====================================
// 4. GET SUBCATEGORIES
// =====================================

const getSubcategories = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        const parent = await Category.findById(id);

        if (!parent) {
            return res.status(404).json({
                success: false,
                message: "Parent category not found"
            });
        }

        const subcategories = await Category.find({
            parentCategory: id,
            isActive: true
        }).sort({ order: 1, name: 1 });

        return res.status(200).json({
            success: true,
            count: subcategories.length,
            subcategories
        });

    } catch (error) {
        console.error("Get Subcategories Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch subcategories"
        });
    }
};

// =====================================
// 5. GET SINGLE CATEGORY
// =====================================

const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        const category = await Category.findById(id)
            .populate("parentCategory", "name slug");

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        return res.status(200).json({
            success: true,
            category
        });

    } catch (error) {
        console.error("Get Category Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch category"
        });
    }
};

// =====================================
// 6. UPDATE CATEGORY
// =====================================

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const {
            name,
            parentCategory,
            isActive,
            order,
            image
        } = req.body;

        // Update name and slug
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Category name cannot be empty"
                });
            }

            const newSlug = generateSlug(name);

            const duplicate = await Category.findOne({
                slug: newSlug,
                _id: { $ne: id }
            });

            if (duplicate) {
                return res.status(409).json({
                    success: false,
                    message: "Another category already uses this name"
                });
            }

            category.name = name.trim();
            category.slug = newSlug;
        }

        // Update parent category
        if (parentCategory !== undefined) {
            if (parentCategory === id) {
                return res.status(400).json({
                    success: false,
                    message: "Category cannot be its own parent"
                });
            }

            if (parentCategory) {
                if (!mongoose.Types.ObjectId.isValid(parentCategory)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid parent category ID"
                    });
                }

                const parent = await Category.findById(parentCategory);

                if (!parent) {
                    return res.status(404).json({
                        success: false,
                        message: "Parent category not found"
                    });
                }

                // Prevent circular hierarchy
                const hasChild = await Category.exists({
                    _id: parentCategory,
                    parentCategory: id
                });

                if (hasChild) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid category hierarchy"
                    });
                }
            }

            category.parentCategory = parentCategory || null;
        }

        if (isActive !== undefined) {
            category.isActive = isActive;
        }

        if (order !== undefined) {
            const newOrder = Number(order);

            if (!Number.isFinite(newOrder) || newOrder < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order value"
                });
            }

            category.order = newOrder;
        }

        if (image !== undefined) {
            category.image = {
                url: image.url || "",
                publicId: image.publicId || ""
            };
        }

        await category.save();

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category
        });

    } catch (error) {
        console.error("Update Category Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update category"
        });
    }
};

// =====================================
// 7. DELETE CATEGORY
// =====================================

const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const hasSubcategories = await Category.exists({
            parentCategory: id
        });

        if (hasSubcategories) {
            return res.status(400).json({
                success: false,
                message: "Delete or reassign subcategories first"
            });
        }

        // Check products using either category or subcategory
        const hasProducts = await Product.exists({
            $or: [
                { category: id },
                { subcategory: id }
            ]
        });

        if (hasProducts) {
            return res.status(400).json({
                success: false,
                message: "Reassign or remove products before deleting category"
            });
        }

        await Category.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully"
        });

    } catch (error) {
        console.error("Delete Category Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete category"
        });
    }
};

// =====================================
// 8. IMPORT CATEGORIES FROM EXCEL
// =====================================

const importCategoriesFromExcel = async (req, res) => {
    let session;

    try {
        // Check file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload an Excel file"
            });
        }

        // Read Excel
        const workbook = XLSX.read(req.file.buffer, {
            type: "buffer"
        });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        if (!sheet) {
            return res.status(400).json({
                success: false,
                message: "Excel sheet not found"
            });
        }

        const rows = XLSX.utils.sheet_to_json(sheet, {
            defval: ""
        });

        if (!rows.length) {
            return res.status(400).json({
                success: false,
                message: "Excel file is empty"
            });
        }

        // Validate Excel headers
        const headers = Object.keys(rows[0]);

        const requiredHeaders = [
            "name",
            "parentCategory",
            "order"
        ];

        const missingHeaders = requiredHeaders.filter(
            header => !headers.includes(header)
        );

        if (missingHeaders.length) {
            return res.status(400).json({
                success: false,
                message: `Missing Excel columns: ${missingHeaders.join(", ")}`
            });
        }

        // Normalize rows
        const normalizedRows = rows.map((row, index) => {
            const name = String(row.name || "").trim();

            const parentCategory = String(
                row.parentCategory || ""
            ).trim();

            const order = row.order === ""
                ? 0
                : Number(row.order);

            if (!name) {
                throw new Error(
                    `Row ${index + 2}: Category name is required`
                );
            }

            const slug = generateSlug(name);

            if (!slug) {
                throw new Error(
                    `Row ${index + 2}: Invalid category name`
                );
            }

            if (!Number.isFinite(order) || order < 0) {
                throw new Error(
                    `Row ${index + 2}: Invalid order`
                );
            }

            return {
                name,
                slug,
                parentCategory,
                order
            };
        });

        // Check duplicate slugs
        const slugs = normalizedRows.map(row => row.slug);

        if (new Set(slugs).size !== slugs.length) {
            throw new Error(
                "Duplicate category names found in Excel"
            );
        }

        // Separate main categories and subcategories
        const mainCategories = normalizedRows.filter(
            row => !row.parentCategory
        );

        const subcategories = normalizedRows.filter(
            row => row.parentCategory
        );

        if (!mainCategories.length) {
            throw new Error(
                "At least one main category is required"
            );
        }

        // Check parent names
        const mainNames = new Set(
            mainCategories.map(row => row.name.toLowerCase())
        );

        for (const row of subcategories) {
            if (!mainNames.has(row.parentCategory.toLowerCase())) {
                throw new Error(
                    `Parent category not found: ${row.parentCategory}`
                );
            }
        }

        // Start transaction
        session = await mongoose.startSession();

        let importedCount = 0;

        await session.withTransaction(async () => {

            // Prevent replacing categories if products exist
            const existingProduct = await Product.exists({})
                .session(session);

            if (existingProduct) {
                throw new Error(
                    "Products already exist. Cannot replace categories safely."
                );
            }

            // Delete old categories
            await Category.deleteMany({}, { session });

            // Create main categories
            const mainDocuments = mainCategories.map(row => ({
                name: row.name,
                slug: row.slug,
                image: {
                    url: "",
                    publicId: ""
                },
                parentCategory: null,
                isActive: true,
                order: row.order
            }));

            const createdMainCategories = await Category.insertMany(
                mainDocuments,
                { session }
            );

            // Create parent ID map
            const parentMap = new Map();

            createdMainCategories.forEach(category => {
                parentMap.set(
                    category.name.toLowerCase(),
                    category._id
                );
            });

            // Create subcategories
            const subDocuments = subcategories.map(row => ({
                name: row.name,
                slug: row.slug,
                image: {
                    url: "",
                    publicId: ""
                },
                parentCategory: parentMap.get(
                    row.parentCategory.toLowerCase()
                ),
                isActive: true,
                order: row.order
            }));

            if (subDocuments.length) {
                await Category.insertMany(subDocuments, {
                    session
                });
            }

            importedCount = normalizedRows.length;
        });

        return res.status(201).json({
            success: true,
            message: "Categories imported successfully",
            totalImported: importedCount,
            mainCategories: mainCategories.length,
            subcategories: subcategories.length
        });

    } catch (error) {
        console.error("Excel Import Error:", error);

        return res.status(400).json({
            success: false,
            message: error.message
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
    createCategory,
    getAllCategories,
    getMainCategories,
    getSubcategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
    importCategoriesFromExcel
};
