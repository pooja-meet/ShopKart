const mongoose = require("mongoose");
const Address = require("../models/Address");

// Reusable helper: Trim input values
const clean = (value) =>
    typeof value === "string" ? value.trim() : "";

// Validate address fields
const validateAddress = (data) => {
    const { name, phone, address, city, state, pincode, addressType } = data;

    if (!name || !phone || !address || !city || !state || !pincode) {
        return "All address fields are required";
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
        return "Please enter a valid 10-digit Indian mobile number";
    }

    if (!/^\d{6}$/.test(pincode)) {
        return "Please enter a valid 6-digit pincode";
    }

    if (
        addressType !== undefined &&
        !["Home", "Work", "Other"].includes(addressType)
    ) {
        return "Invalid address type";
    }

    return null;
};

// 1. Add Address
const addAddress = async (req, res) => {
    try {
        const name = clean(req.body.name);
        const phone = clean(req.body.phone);
        const address = clean(req.body.address);
        const city = clean(req.body.city);
        const state = clean(req.body.state);
        const pincode = clean(req.body.pincode);
        const addressType = clean(req.body.addressType) || "Home";

        const validationError = validateAddress({
            name, phone, address, city, state, pincode, addressType
        });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const addressCount = await Address.countDocuments({
            user: req.user.id
        });

        const newAddress = await Address.create({
            user: req.user.id,
            name,
            phone,
            address,
            city,
            state,
            pincode,
            addressType,
            isDefault: addressCount === 0
        });

        return res.status(201).json({
            success: true,
            message: "Address added successfully",
            address: newAddress
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 2. Get Logged-in User Addresses
const getAddresses = async (req, res) => {
    try {
        const addresses = await Address.find({
            user: req.user.id
        }).sort({ isDefault: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            addresses
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 3. Update Address
const updateAddress = async (req, res) => {
    try {
        const allowedFields = [
            "name",
            "phone",
            "address",
            "city",
            "state",
            "pincode",
            "addressType"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = clean(req.body[field]);
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        // Get existing address belonging to logged-in user
        const existingAddress = await Address.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!existingAddress) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        // Validate updated data along with existing values
        const finalData = {
            name: updates.name ?? existingAddress.name,
            phone: updates.phone ?? existingAddress.phone,
            address: updates.address ?? existingAddress.address,
            city: updates.city ?? existingAddress.city,
            state: updates.state ?? existingAddress.state,
            pincode: updates.pincode ?? existingAddress.pincode,
            addressType: updates.addressType ?? existingAddress.addressType
        };

        const validationError = validateAddress(finalData);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        Object.assign(existingAddress, updates);
        await existingAddress.save();

        return res.status(200).json({
            success: true,
            message: "Address updated successfully",
            address: existingAddress
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 4. Delete Address
const deleteAddress = async (req, res) => {
    try {
        const deletedAddress = await Address.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!deletedAddress) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        // If deleted address was default, assign another one
        if (deletedAddress.isDefault) {
            const nextAddress = await Address.findOne({
                user: req.user.id
            }).sort({ createdAt: -1 });

            if (nextAddress) {
                nextAddress.isDefault = true;
                await nextAddress.save();
            }
        }

        return res.status(200).json({
            success: true,
            message: "Address deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 5. Set Default Address
const setDefaultAddress = async (req, res) => {
    try {
        const { id } = req.params;

        // Step 1: Validate address ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid address ID"
            });
        }

        // Step 2: Check address belongs to logged-in user
        const selectedAddress = await Address.findOne({
            _id: id,
            user: req.user.id
        });

        if (!selectedAddress) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        // Step 3: Make all user's addresses non-default
        await Address.updateMany(
            { user: req.user.id },
            { $set: { isDefault: false } }
        );

        // Step 4: Set selected address as default
        const address = await Address.findOneAndUpdate(
            {
                _id: id,
                user: req.user.id
            },
            {
                $set: { isDefault: true }
            },
            { new: true }
        );

        return res.status(200).json({
            success: true,
            message: "Default address updated successfully",
            address
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addAddress,
    getAddresses,
    updateAddress,
    deleteAddress,
    setDefaultAddress
};
