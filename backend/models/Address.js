const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            trim: true,
            required: true
        },

        phone: {
            type: String,
            trim: true,
            required: true
        },

        address: {
            type: String,
            trim: true,
            required: true
        },

        city: {
            type: String,
            trim: true,
            required: true
        },

        state: {
            type: String,
            trim: true,
            required: true
        },

        pincode: {
            type: String,
            trim: true,
            required: true
        },

        addressType: {
            type: String,
            enum: ["Home", "Work", "Other"],
            default: "Home",
            trim: true
        },

        isDefault: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Address", addressSchema);