
import { useEffect, useState } from "react";
import { useAuth } from "../../../Context/AuthContext";
import toast from "react-hot-toast";
import "./AddressBook.css";
import API_URL from '../../../services/api'

const initialForm = {
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    addressType: "Home"
};

export default function AddressBook() {
    const { user } = useAuth();

    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState(initialForm);

    // Fetch Addresses
    const fetchAddresses = async () => {
        try {
            const response = await fetch(`${API_URL}/addresses`, {
                method: "GET",
                credentials: "include"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch addresses");
            }

            setAddresses(result.addresses || []);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchAddresses();
        } else {
            setLoading(false);
            setAddresses([]);
        }
    }, [user]);

    // Input Change
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Add Address
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!/^[0-9]{10}$/.test(formData.phone)) {
            return toast.error("Enter a valid 10-digit phone number");
        }

        if (!/^[0-9]{6}$/.test(formData.pincode)) {
            return toast.error("Enter a valid 6-digit pincode");
        }

        try {
            setSaving(true);

            const response = await fetch(`${API_URL}/addresses`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to add address");
            }

            toast.success("Address added successfully!");

            setFormData(initialForm);
            setShowForm(false);

            await fetchAddresses();

        } catch (error) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="address-loading">Loading addresses...</div>;
    }
    // Edit Address
    const handleEdit = async (item) => {
        const updatedData = {
            name: item.name,
            phone: item.phone,
            address: item.address,
            city: item.city,
            state: item.state,
            pincode: item.pincode,
            addressType: item.addressType
        };

        const name = prompt("Enter full name:", updatedData.name);
        if (name === null) return;

        const phone = prompt("Enter phone number:", updatedData.phone);
        if (phone === null) return;

        const address = prompt("Enter full address:", updatedData.address);
        if (address === null) return;

        const city = prompt("Enter city:", updatedData.city);
        if (city === null) return;

        const state = prompt("Enter state:", updatedData.state);
        if (state === null) return;

        const pincode = prompt("Enter pincode:", updatedData.pincode);
        if (pincode === null) return;

        try {
            const response = await fetch(`${API_URL}/addresses/${item._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...updatedData,
                    name,
                    phone,
                    address,
                    city,
                    state,
                    pincode
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to update address");
            }

            toast.success("Address updated successfully!");
            await fetchAddresses();
        } catch (error) {
            toast.error(error.message);
        }
    };

    // Delete Address
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this address?")) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/addresses/${id}`, {
                method: "DELETE",
                credentials: "include"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to delete address");
            }

            toast.success("Address deleted successfully!");
            await fetchAddresses();
        } catch (error) {
            toast.error(error.message);
        }
    };

    // Set Default Address
    const handleSetDefault = async (id) => {
        try {
            const response = await fetch(
                `${API_URL}/addresses/${id}/default`,
                {
                    method: "PATCH",
                    credentials: "include"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to update default address");
            }

            toast.success("Default address updated!");
            await fetchAddresses();
        } catch (error) {
            toast.error(error.message);
        }
    };


    return (
        <div className="address-book">

            <div className="address-header">
                <div>
                    <h2>My Addresses</h2>
                    <p>Manage your saved delivery addresses</p>
                </div>

                <button
                    className="add-address-btn"
                    onClick={() => setShowForm(!showForm)}
                >
                    + Add New Address
                </button>
            </div>

            {/* Add Address Form */}
            {showForm && (
                <div className="address-form-container">

                    <h3>Add New Address</h3>

                    <form onSubmit={handleSubmit}>

                        <div className="address-form-grid">

                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="10-digit phone number"
                                    maxLength={10}
                                    required
                                />
                            </div>

                            <div className="form-group full-width">
                                <label>Full Address</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="House no, street, area"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>City</label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder="Enter city"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>State</label>
                                <input
                                    type="text"
                                    name="state"
                                    value={formData.state}
                                    onChange={handleChange}
                                    placeholder="Enter state"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Pincode</label>
                                <input
                                    type="text"
                                    name="pincode"
                                    value={formData.pincode}
                                    onChange={handleChange}
                                    placeholder="6-digit pincode"
                                    maxLength={6}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Address Type</label>
                                <select
                                    name="addressType"
                                    value={formData.addressType}
                                    onChange={handleChange}
                                >
                                    <option value="Home">Home</option>
                                    <option value="Work">Work</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                        </div>

                        <div className="address-form-actions">
                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={() => {
                                    setShowForm(false);
                                    setFormData(initialForm);
                                }}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="save-address-btn"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Address"}
                            </button>
                        </div>

                    </form>
                </div>
            )}

            {/* Address List */}
            {addresses.length === 0 ? (
                <div className="empty-address">
                    <h3>No saved addresses</h3>
                    <p>Add an address for faster checkout.</p>
                </div>
            ) : (
                <div className="address-grid">

                    {addresses.map((item) => (
                        <div className="address-card" key={item._id}>

                            <div className="address-card-header">
                                <span className="address-type">
                                    {item.addressType}
                                </span>

                                {item.isDefault && (
                                    <span className="default-badge">
                                        Default
                                    </span>
                                )}
                            </div>

                            <h3>{item.name}</h3>
                            <p>{item.phone}</p>
                            <p>{item.address}</p>

                            <p>
                                {item.city}, {item.state} - {item.pincode}
                            </p>

                            <div className="address-actions">

                                {!item.isDefault && (
                                    <button onClick={() => handleSetDefault(item._id)}>
                                        Set Default
                                    </button>
                                )}

                                <button onClick={() => handleEdit(item)}>
                                    Edit
                                </button>

                                <button
                                    className="delete-address-btn"
                                    onClick={() => handleDelete(item._id)}
                                >
                                    Delete
                                </button>

                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}
