
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        oldPrice: {
            type: Number,
            required: true,
            min: 0
        },

        // Main Category Reference
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true
        },

        // Subcategory Reference
        subcategory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            default: null
        },

        image: {
            url: {
                type: String,
                required: true
            },
            publicId: {
                type: String,
                required: true
            }
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },

        isActive: {
            type: Boolean,
            default: true
        },
        // Stock Management
        stock: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        },

        lowStockThreshold: {
            type: Number,
            default: 5,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
