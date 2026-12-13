
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/verifyToken");

const {
    addAddress,
    getAddresses,
    updateAddress,
    deleteAddress,
    setDefaultAddress
} = require("../controllers/addressController");

router.post("/", verifyToken, addAddress);
router.get("/", verifyToken, getAddresses);
router.put("/:id", verifyToken, updateAddress);
router.delete("/:id", verifyToken, deleteAddress);
router.patch("/:id/default", verifyToken, setDefaultAddress);

module.exports = router;
