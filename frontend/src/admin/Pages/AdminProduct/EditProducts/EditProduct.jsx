import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "./EditProduct.css";
import API_URL from "../../../../services/api";

const PRODUCT_API_URL = `${API_URL}/products`;
const CATEGORY_URL = `${API_URL}/categories`;

export default function EditProduct() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        price: "",
        oldPrice: "",
        category: "",
        subcategory: "",
        description: "",
        rating: "0",
        stock: "0",
        lowStockThreshold: "5"
    });

    const [mainCategories, setMainCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);

    const [preview, setPreview] = useState("");
    const [image, setImage] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [subcategoryLoading, setSubcategoryLoading] = useState(false);

    // Fetch product and main categories
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [productResponse, categoryResponse] = await Promise.all([
                    fetch(`${PRODUCT_API_URL}/${id}`, {
                        credentials: "include"
                    }),
                    fetch(`${CATEGORY_URL}/main`, {
                        credentials: "include"
                    })
                ]);

                const productResult = await productResponse.json();
                const categoryResult = await categoryResponse.json();

                if (!productResponse.ok || !productResult.success) {
                    throw new Error(
                        productResult.message || "Product not found"
                    );
                }

                if (!categoryResponse.ok || !categoryResult.success) {
                    throw new Error(
                        categoryResult.message || "Categories loading failed"
                    );
                }

                const product = productResult.product;

                setFormData({
                    name: product.name || "",
                    price: product.price ?? "",
                    oldPrice: product.oldPrice ?? "",
                    category: product.category?._id || product.category || "",
                    subcategory: product.subcategory?._id || product.subcategory || "",
                    description: product.description || "",
                    rating: product.rating ?? 0,
                    stock: product.stock ?? 0,
                    lowStockThreshold: product.lowStockThreshold ?? 5
                });

                setPreview(product.image?.url || "");
                setMainCategories(categoryResult.categories || []);

            } catch (error) {
                toast.error(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // Fetch subcategories when category changes
    useEffect(() => {
        if (!formData.category) {
            setSubcategories([]);
            return;
        }

        const fetchSubcategories = async () => {
            try {
                setSubcategoryLoading(true);

                const response = await fetch(
                    `${CATEGORY_URL}/${formData.category}/subcategories`,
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

                setSubcategories(result.subcategories || []);

            } catch (error) {
                toast.error(error.message);
                setSubcategories([]);
            } finally {
                setSubcategoryLoading(false);
            }
        };

        fetchSubcategories();
    }, [formData.category]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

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

    // Handle image
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    // Update product
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.category) {
            return toast.error("Please select a category");
        }

        try {
            setSaving(true);

            const data = new FormData();

            data.append("name", formData.name);
            data.append("price", formData.price);
            data.append("oldPrice", formData.oldPrice);
            data.append("category", formData.category);
            data.append("subcategory", formData.subcategory);
            data.append("description", formData.description);
            data.append("rating", formData.rating);
            data.append("stock", formData.stock);
            data.append("lowStockThreshold", formData.lowStockThreshold);
            if (image) {
                data.append("image", image);
            }

            const response = await fetch(`${PRODUCT_API_URL}/${id}`, {
                method: "PUT",
                credentials: "include",
                body: data
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Product update failed"
                );
            }

            toast.success("Product updated successfully!");

            navigate("/admin/products");

        } catch (error) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <h2>Loading Product...</h2>;
    }

    return (
        <div className="edit-product-page">

            <h2>Edit Product</h2>
            <p>Update your product information.</p>

            <form
                className="edit-product-form"
                onSubmit={handleSubmit}
            >

                <div className="form-group">
                    <label>Product Name</label>

                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-row">

                    <div className="form-group">
                        <label>Price</label>

                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            min="0"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Old Price</label>

                        <input
                            type="number"
                            name="oldPrice"
                            value={formData.oldPrice}
                            onChange={handleChange}
                            min="0"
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
                    >
                        <option value="">Select Category</option>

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
                        disabled={!formData.category || subcategoryLoading}
                    >
                        <option value="">
                            {!formData.category
                                ? "Select main category first"
                                : subcategoryLoading
                                    ? "Loading..."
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

                <div className="form-group">
                    <label>Description</label>

                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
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

                {/* Inventory Management */}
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
                                min="0"
                                step="1"
                                required
                            />
                        </div>

                    </div>

                    <p className="stock-help-text">
                        Low stock alert will be triggered when stock reaches
                        the threshold or goes below it.
                    </p>
                </div>

                <div className="form-group">
                    <label>Product Image</label>

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                    />

                    {preview && (
                        <img
                            src={preview}
                            alt="Product preview"
                            className="edit-image-preview"
                        />
                    )}
                </div>

                <button
                    type="submit"
                    className="update-product-btn"
                    disabled={saving || subcategoryLoading}
                >
                    {saving ? "Updating..." : "Update Product"}
                </button>

            </form>
        </div>
    );
}