import toast from "react-hot-toast";
import "./AddProduct.css";
import API_URL from "../../../../services/api";

import { useEffect, useRef, useState } from "react";

const PRODUCT_API_URL = `${API_URL}/products`;
const CATEGORY_API_URL = `${API_URL}/categories`;

const initialFormData = {
    name: "",
    price: "",
    oldPrice: "",
    category: "",
    subcategory: "",
    description: "",
    rating: "0",
    stock: "0",
    lowStockThreshold: "5",
    image: null
};

export default function AddProduct() {
    const [formData, setFormData] = useState(initialFormData);

    const [mainCategories, setMainCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);

    const [loading, setLoading] = useState(false);
    const [categoryLoading, setCategoryLoading] = useState(true);
    const [subcategoryLoading, setSubcategoryLoading] = useState(false);

    const [preview, setPreview] = useState("");

    const formRef = useRef(null);

    // Clean up image preview URL
    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    // Fetch Main Categories
    useEffect(() => {
        const fetchMainCategories = async () => {
            try {
                const response = await fetch(`${CATEGORY_API_URL}/main`, {
                    credentials: "include"
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Categories loading failed"
                    );
                }

                setMainCategories(result.categories || []);
            } catch (error) {
                toast.error(error.message);
            } finally {
                setCategoryLoading(false);
            }
        };

        fetchMainCategories();
    }, []);

    // Fetch Subcategories
    useEffect(() => {
        if (!formData.category) {
            setSubcategories([]);
            return;
        }

        const fetchSubcategories = async () => {
            try {
                setSubcategoryLoading(true);

                const response = await fetch(
                    `${CATEGORY_API_URL}/${formData.category}/subcategories`,
                    {
                        credentials: "include"
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Subcategories loading failed"
                    );
                }

                setSubcategories(
                    result.subcategories || result.categories || []
                );
            } catch (error) {
                toast.error(error.message);
                setSubcategories([]);
            } finally {
                setSubcategoryLoading(false);
            }
        };

        fetchSubcategories();
    }, [formData.category]);

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value, files } = e.target;

        if (name === "image") {
            const file = files?.[0];

            if (!file) return;

            setFormData((prev) => ({
                ...prev,
                image: file
            }));

            setPreview(URL.createObjectURL(file));
            return;
        }

        if (name === "category") {
            setFormData((prev) => ({
                ...prev,
                category: value,
                subcategory: ""
            }));

            setSubcategories([]);
            return;
        }

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Submit Product
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.image) {
            toast.error("Please select a product image");
            return;
        }

        if (!formData.category) {
            toast.error("Please select a category");
            return;
        }

        if (Number(formData.oldPrice) < Number(formData.price)) {
            toast.error("Old price must be greater than or equal to price");
            return;
        }

        try {
            setLoading(true);

            const data = new FormData();

            data.append("name", formData.name.trim());
            data.append("price", formData.price);
            data.append("oldPrice", formData.oldPrice);
            data.append("category", formData.category);
            data.append("subcategory", formData.subcategory);
            data.append("description", formData.description.trim());
            data.append("rating", formData.rating);
            data.append("stock", formData.stock);
            data.append("lowStockThreshold", formData.lowStockThreshold);
            data.append("image", formData.image);

            const response = await fetch(PRODUCT_API_URL, {
                method: "POST",
                credentials: "include",
                body: data
            });

            const responseText = await response.text();

            let result;

            try {
                result = responseText ? JSON.parse(responseText) : {};
            } catch {
                throw new Error("Backend returned an invalid response");
            }

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || `Request failed: ${response.status}`
                );
            }

            toast.success(
                result.message || "Product added successfully!"
            );

            setFormData(initialFormData);
            setPreview("");

            if (formRef.current) {
                formRef.current.reset();
            }

        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-product-page">

            <div className="add-product-heading">
                <h2>Add New Product</h2>
                <p>Add a new product to your ShopKart store.</p>
            </div>

            <form
                ref={formRef}
                className="add-product-form"
                onSubmit={handleSubmit}
            >

                {/* Product Name */}
                <div className="form-group">
                    <label>Product Name</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter product name"
                        required
                    />
                </div>

                {/* Price */}
                <div className="form-row">

                    <div className="form-group">
                        <label>Selling Price (₹)</label>
                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            placeholder="Enter selling price"
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Old Price (₹)</label>
                        <input
                            type="number"
                            name="oldPrice"
                            value={formData.oldPrice}
                            onChange={handleChange}
                            placeholder="Enter old price"
                            min="0"
                            step="0.01"
                            required
                        />
                    </div>

                </div>

                {/* Main Category */}
                <div className="form-group">
                    <label>Main Category</label>

                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                        disabled={categoryLoading}
                    >
                        <option value="">
                            {categoryLoading
                                ? "Loading categories..."
                                : "Select Category"}
                        </option>

                        {mainCategories.map((category) => (
                            <option
                                key={category._id}
                                value={category._id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Subcategory */}
                <div className="form-group">
                    <label>Subcategory</label>

                    <select
                        name="subcategory"
                        value={formData.subcategory}
                        onChange={handleChange}
                        disabled={
                            !formData.category || subcategoryLoading
                        }
                    >
                        <option value="">
                            {!formData.category
                                ? "First select a category"
                                : subcategoryLoading
                                    ? "Loading subcategories..."
                                    : subcategories.length === 0
                                        ? "No subcategories available"
                                        : "Select Subcategory"}
                        </option>

                        {subcategories.map((subcategory) => (
                            <option
                                key={subcategory._id}
                                value={subcategory._id}
                            >
                                {subcategory.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Description */}
                <div className="form-group">
                    <label>Description</label>

                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Enter product description"
                        rows="5"
                        required
                    />
                </div>

                {/* Rating */}
                <div className="form-group">
                    <label>Product Rating (0 - 5)</label>

                    <input
                        type="number"
                        name="rating"
                        value={formData.rating}
                        onChange={handleChange}
                        min="0"
                        max="5"
                        step="0.1"
                        required
                    />
                </div>

                {/* Stock Management */}
                <div className="form-section">
                    <h3>Inventory Management</h3>

                    <div className="form-row">

                        <div className="form-group">
                            <label>Stock Quantity</label>

                            <input
                                type="number"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                placeholder="Enter available stock"
                                min="0"
                                step="1"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Low Stock Threshold</label>

                            <input
                                type="number"
                                name="lowStockThreshold"
                                value={formData.lowStockThreshold}
                                onChange={handleChange}
                                placeholder="Example: 5"
                                min="0"
                                step="1"
                                required
                            />
                        </div>

                    </div>

                    <p className="stock-help-text">
                        Low stock alert will be triggered when stock
                        reaches the threshold or goes below it.
                    </p>
                </div>

                {/* Product Image */}
                <div className="form-group">
                    <label>Product Image</label>

                    <input
                        type="file"
                        name="image"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleChange}
                        required
                    />

                    {preview && (
                        <img
                            src={preview}
                            alt="Product preview"
                            className="image-preview"
                        />
                    )}
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={loading || categoryLoading}
                    className="submit-product-btn"
                >
                    {loading ? "Uploading..." : "Add Product"}
                </button>

            </form>
        </div>
    );
}
