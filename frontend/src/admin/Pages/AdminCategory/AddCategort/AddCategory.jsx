import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import API_URL from "../../../../services/api";
import "./AddCategory.css";

export default function AddCategory() {
    const navigate = useNavigate();

    const [mainCategories, setMainCategories] = useState([]);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        parentCategory: "",
        order: 0,
        isActive: true,
    });

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch(`${API_URL}/categories/main`, {
                    credentials: "include",
                });

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Categories load failed");
                }

                setMainCategories(data.categories || []);
            } catch (error) {
                toast.error(error.message);
            }
        };

        fetchCategories();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            return toast.error("Category name is required");
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/categories`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    parentCategory: formData.parentCategory || null,
                    order: Number(formData.order) || 0,
                    isActive: formData.isActive,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Category creation failed");
            }

            toast.success("Category created successfully!");

            setFormData({
                name: "",
                parentCategory: "",
                order: 0,
                isActive: true,
            });

            navigate("/admin/categories");
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-category-page">
            <div className="add-category-header">
                <div>
                    <h2>Add Category</h2>
                    <p>Create a main category or a subcategory.</p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/admin/categories")}
                    className="add-category-back"
                >
                    Back
                </button>
            </div>

            <form className="add-category-form" onSubmit={handleSubmit}>
                <div className="add-category-group">
                    <label>Category Name</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter category name"
                        required
                    />
                </div>

                <div className="add-category-group">
                    <label>Parent Category</label>
                    <select
                        name="parentCategory"
                        value={formData.parentCategory}
                        onChange={handleChange}
                    >
                        <option value="">None (Main Category)</option>

                        {mainCategories.map((category) => (
                            <option key={category._id} value={category._id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                    <small>
                        Leave as None to create a main category. Select a parent to create
                        a subcategory.
                    </small>
                </div>

                <div className="add-category-group">
                    <label>Display Order</label>
                    <input
                        type="number"
                        name="order"
                        min="0"
                        value={formData.order}
                        onChange={handleChange}
                    />
                </div>

                <div className="add-category-group">
                    <label>Status</label>
                    <select
                        value={formData.isActive ? "true" : "false"}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                isActive: e.target.value === "true",
                            }))
                        }
                    >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                </div>

                <div className="add-category-actions">
                    <button
                        type="button"
                        className="add-category-cancel"
                        onClick={() => navigate("/admin/categories")}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="add-category-submit"
                        disabled={loading}
                    >
                        {loading ? "Saving..." : "Create Category"}
                    </button>
                </div>
            </form>
        </div>
    );
}