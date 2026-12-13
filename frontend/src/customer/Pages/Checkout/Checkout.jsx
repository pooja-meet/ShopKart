
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useCart } from "../../../Context/CartContext";
import { useAuth } from "../../../Context/AuthContext";

import "./Checkout.css";
import API_URL from "../../../services/api";

const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

const initialAddress = {
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    addressType: "Home"
};

export default function Checkout() {
    const navigate = useNavigate();

    const { cart, totalPrice, clearCart } = useCart();
    const { user, loading } = useAuth();

    const userId = user?._id || user?.id;

    const [addresses, setAddresses] = useState([]);
    const [addressLoading, setAddressLoading] = useState(true);
    const [selectedAddressId, setSelectedAddressId] = useState("");
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [saveAddress, setSaveAddress] = useState(true);

    const [shippingAddress, setShippingAddress] = useState({
        ...initialAddress,
        name: user?.name || ""
    });

    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [submitting, setSubmitting] = useState(false);

    const deliveryCharge = totalPrice > 2000 ? 40 : 0;
    const totalAmount = totalPrice + deliveryCharge;

    // Fetch saved addresses
    const fetchAddresses = async () => {
        try {
            setAddressLoading(true);

            const response = await fetch(`${API_URL}/addresses`, {
                method: "GET",
                credentials: "include"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch addresses");
            }

            const savedAddresses = result.addresses || [];

            setAddresses(savedAddresses);

            if (savedAddresses.length > 0) {
                const defaultAddress =
                    savedAddresses.find((item) => item.isDefault) ||
                    savedAddresses[0];

                setSelectedAddressId(defaultAddress._id);
                setShippingAddress(defaultAddress);
                setShowAddressForm(false);
            } else {
                setSelectedAddressId("");
                setShippingAddress({
                    ...initialAddress,
                    name: user?.name || ""
                });
                setShowAddressForm(true);
            }
        } catch (error) {
            toast.error(error.message);
            setShowAddressForm(true);
        } finally {
            setAddressLoading(false);
        }
    };

    useEffect(() => {
        if (userId) {
            fetchAddresses();
        }
    }, [userId]);

    // Select saved address
    const handleSelectAddress = (item) => {
        setSelectedAddressId(item._id);
        setShippingAddress(item);
        setShowAddressForm(false);
    };

    // Add new address
    const handleNewAddress = () => {
        setSelectedAddressId("");
        setShippingAddress({
            ...initialAddress,
            name: user?.name || ""
        });
        setShowAddressForm(true);
    };

    // Input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setShippingAddress((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Place order
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user) {
            toast.error("Please login first!");
            navigate("/login");
            return;
        }

        if (cart.length === 0) {
            toast.error("Your cart is empty!");
            return;
        }

        if (!/^[0-9]{10}$/.test(shippingAddress.phone)) {
            toast.error("Enter a valid 10-digit phone number");
            return;
        }

        if (!/^[0-9]{6}$/.test(shippingAddress.pincode)) {
            toast.error("Enter a valid 6-digit pincode");
            return;
        }

        try {
            setSubmitting(true);

            const orderData = {
                items: cart.map((item) => ({
                    product: item._id,
                    quantity: item.quantity
                })),

                shippingAddress: {
                    name: shippingAddress.name,
                    phone: shippingAddress.phone,
                    address: shippingAddress.address,
                    city: shippingAddress.city,
                    state: shippingAddress.state,
                    pincode: shippingAddress.pincode
                },

                paymentMethod
            };

            // Place order
            const response = await fetch(`${API_URL}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to place order"
                );
            }

            // Save new address for future orders
            if (showAddressForm && saveAddress) {
                try {
                    const addressResponse = await fetch(
                        `${API_URL}/addresses`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            credentials: "include",
                            body: JSON.stringify(shippingAddress)
                        }
                    );

                    const addressResult = await addressResponse.json();

                    if (!addressResponse.ok) {
                        toast.error(
                            "Order placed, but address could not be saved."
                        );
                    }
                } catch (addressError) {
                    console.error("Address Save Error:", addressError);
                    toast.error(
                        "Order placed, but address could not be saved."
                    );
                }
            }

            clearCart();

            toast.success("Order placed successfully!");
            navigate("/");

        } catch (error) {
            console.error("Place Order Error:", error);
            toast.error(error.message || "Something went wrong!");
        } finally {
            setSubmitting(false);
        }
    };

    // Authentication loading
    if (loading) {
        return <p>Checking login...</p>;
    }

    if (!user) {
        return (
            <div className="checkout-message">
                <h2>Please login to continue checkout</h2>
                <button onClick={() => navigate("/login")}>
                    Login
                </button>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="checkout-message">
                <h2>Your cart is empty!</h2>
                <button onClick={() => navigate("/")}>
                    Continue Shopping
                </button>
            </div>
        );
    }

    return (
        <div className="checkout-container">

            <h1>Checkout</h1>

            <div className="checkout-layout">

                <form
                    className="checkout-form"
                    onSubmit={handleSubmit}
                >

                    {/* Saved Addresses */}
                    <h2>Shipping Address</h2>

                    {addressLoading ? (
                        <p>Loading saved addresses...</p>
                    ) : (
                        <>
                            {addresses.length > 0 && (
                                <div className="saved-addresses">

                                    <h3>Select Delivery Address</h3>

                                    {addresses.map((item) => (
                                        <label
                                            className={`saved-address-card ${
                                                selectedAddressId === item._id
                                                    ? "selected"
                                                    : ""
                                            }`}
                                            key={item._id}
                                        >

                                            <input
                                                type="radio"
                                                name="savedAddress"
                                                checked={
                                                    selectedAddressId === item._id
                                                }
                                                onChange={() =>
                                                    handleSelectAddress(item)
                                                }
                                            />

                                            <div>
                                                <div className="saved-address-heading">
                                                    <strong>{item.name}</strong>

                                                    <span>
                                                        {item.addressType}
                                                    </span>

                                                    {item.isDefault && (
                                                        <small>Default</small>
                                                    )}
                                                </div>

                                                <p>{item.phone}</p>
                                                <p>{item.address}</p>

                                                <p>
                                                    {item.city}, {item.state} -{" "}
                                                    {item.pincode}
                                                </p>
                                            </div>

                                        </label>
                                    ))}

                                </div>
                            )}

                            <button
                                type="button"
                                className="new-address-btn"
                                onClick={handleNewAddress}
                            >
                                + Add New Address
                            </button>
                        </>
                    )}

                    {/* New Address Form */}
                    {showAddressForm && (
                        <div className="new-address-form">

                            <h3>Enter Delivery Address</h3>

                            <label>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                value={shippingAddress.name}
                                onChange={handleChange}
                                required
                            />

                            <label>Phone Number</label>
                            <input
                                type="tel"
                                name="phone"
                                value={shippingAddress.phone}
                                onChange={handleChange}
                                pattern="[0-9]{10}"
                                maxLength="10"
                                placeholder="Enter 10 digit mobile number"
                                required
                            />

                            <label>Address</label>
                            <textarea
                                name="address"
                                value={shippingAddress.address}
                                onChange={handleChange}
                                placeholder="House number, street, area"
                                required
                            />

                            <label>City</label>
                            <input
                                type="text"
                                name="city"
                                value={shippingAddress.city}
                                onChange={handleChange}
                                required
                            />

                            <label>State</label>
                            <input
                                type="text"
                                name="state"
                                value={shippingAddress.state}
                                onChange={handleChange}
                                required
                            />

                            <label>Pincode</label>
                            <input
                                type="text"
                                name="pincode"
                                value={shippingAddress.pincode}
                                onChange={handleChange}
                                pattern="[0-9]{6}"
                                maxLength="6"
                                placeholder="Enter 6 digit pincode"
                                required
                            />

                            <label>Address Type</label>
                            <select
                                name="addressType"
                                value={shippingAddress.addressType}
                                onChange={handleChange}
                            >
                                <option value="Home">Home</option>
                                <option value="Work">Work</option>
                                <option value="Other">Other</option>
                            </select>

                            <label className="save-address-option">
                                <input
                                    type="checkbox"
                                    checked={saveAddress}
                                    onChange={(e) =>
                                        setSaveAddress(e.target.checked)
                                    }
                                />
                                Save this address for future orders
                            </label>

                        </div>
                    )}

                    {/* Payment Method */}
                    <h2>Payment Method</h2>

                    <label className="payment-option">
                        <input
                            type="radio"
                            name="paymentMethod"
                            value="COD"
                            checked={paymentMethod === "COD"}
                            onChange={(e) =>
                                setPaymentMethod(e.target.value)
                            }
                        />

                        Cash on Delivery (COD)
                    </label>

                    <button
                        type="submit"
                        className="place-order-btn"
                        disabled={
                            submitting ||
                            addressLoading ||
                            (!selectedAddressId && !showAddressForm)
                        }
                    >
                        {submitting
                            ? "Placing Order..."
                            : `Place Order ${formatPrice(totalAmount)}`
                        }
                    </button>

                </form>

                {/* Order Summary */}
                <div className="checkout-summary">

                    <h2>Order Summary</h2>

                    {cart.map((item) => (
                        <div
                            className="summary-item"
                            key={item._id}
                        >

                            <img
                                src={item.image?.url}
                                alt={item.name}
                            />

                            <div>
                                <h4>{item.name}</h4>

                                <p>
                                    Quantity: {item.quantity}
                                </p>

                                <p>
                                    {formatPrice(item.price * item.quantity)}
                                </p>
                            </div>

                        </div>
                    ))}

                    <div className="summary-total">

                        <p>
                            Subtotal:
                            <span>{formatPrice(totalPrice)}</span>
                        </p>

                        <p>
                            Delivery:
                            <span>
                                {deliveryCharge === 0
                                    ? "FREE"
                                    : formatPrice(deliveryCharge)}
                            </span>
                        </p>

                        <h3>
                            Total:
                            <span>{formatPrice(totalAmount)}</span>
                        </h3>

                    </div>

                </div>

            </div>

        </div>
    );
}
