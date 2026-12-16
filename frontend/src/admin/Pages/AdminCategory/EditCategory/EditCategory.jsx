import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import API_URL from "../../../../services/api";
import "./EditCategory.css";

export default function EditCategory() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [category, setCategory] = useState(null);
    const [mainCategories, setMainCategories] = useState([]);

    const [formData, setFormData] = useState({
        name: "",
        parentCategory: "",
        order: 0,
        isActive: true,
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [categoryResponse, mainResponse] = await Promise.all([
                    fetch(`${API_URL}/categories/${id}`, {
                        credentials: "include",
                    }),
                    fetch(`${API_URL}/categories/main`, {
                        credentials: "include",
                    }),
                ]);

                const categoryData = await categoryResponse.json();
                const mainData = await mainResponse.json();

                if (!categoryResponse.ok || !categoryData.success) {
                    throw new Error(categoryData.message || "Category not found");
                }

                if (!mainResponse.ok || !mainData.success) {
                    throw new Error(mainData.message || "Could not load main categories");
                }

                const currentCategory = categoryData.category;

                setCategory(currentCategory);
                setMainCategories(
                    (mainData.categories || []).filter(
                        (item) => item._id !== currentCategory._id
                    )
                );

                setFormData({
                    name: currentCategory.name || "",
                    parentCategory: currentCategory.parentCategory?._id || "",
                    order: currentCategory.order ?? 0,
                    isActive: currentCategory.isActive ?? true,
                });
            } catch (error) {
                toast.error(error.message || "Something went wrong");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            return toast.error("Category name is required");
        }

        setSaving(true);

        try {
            const response = await fetch(`${API_URL}/categories/${id}`, {
                method: "PUT",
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
                throw new Error(data.message || "Category update failed");
            }

            toast.success("Category updated successfully!");
            navigate("/admin/categories");
        } catch (error) {
            toast.error(error.message || "Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="edit-category-message">Loading category...</div>;
    }

    if (!category) {
        return (
            <div className="edit-category-message">
                Category not found.
                <button onClick={() => navigate("/admin/categories")}>
                    Back to Categories
                </button>
            </div>
        );
    }

    return (
        <div className="edit-category-page">
            <div className="edit-category-header">
                <div>
                    <h2>Edit Category</h2>
                    <p>Update category details for your ShopKart store.</p>
                </div>

                <button
                    type="button"
                    className="edit-back-btn"
                    onClick={() => navigate("/admin/categories")}
                >
                    Back
                </button>
            </div>

            <form className="edit-category-form" onSubmit={handleSubmit}>
                <div className="edit-form-group">
                    <label htmlFor="categoryName">Category Name</label>
                    <input
                        id="categoryName"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter category name"
                        required
                    />
                </div>

                <div className="edit-form-group">
                    <label htmlFor="parentCategory">Parent Category</label>
                    <select
                        id="parentCategory"
                        name="parentCategory"
                        value={formData.parentCategory}
                        onChange={handleChange}
                    >
                        <option value="">None (Main Category)</option>

                        {mainCategories.map((item) => (
                            <option key={item._id} value={item._id}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                    <small>
                        Select a parent to make this a subcategory. Leave it as None for a
                        main category.
                    </small>
                </div>

                <div className="edit-form-group">
                    <label htmlFor="categoryOrder">Display Order</label>
                    <input
                        id="categoryOrder"
                        type="number"
                        name="order"
                        min="0"
                        value={formData.order}
                        onChange={handleChange}
                    />
                </div>

                <div className="edit-form-group edit-status-group">
                    <label htmlFor="categoryStatus">Status</label>
                    <select
                        id="categoryStatus"
                        name="isActive"
                        value={formData.isActive ? "true" : "false"}
                        onChange={(e) =>
                            setFormData((previous) => ({
                                ...previous,
                                isActive: e.target.value === "true",
                            }))
                        }
                    >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                </div>

                <div className="edit-category-actions">
                    <button
                        type="button"
                        className="edit-cancel-btn"
                        onClick={() => navigate("/admin/categories")}
                    >
                        Cancel
                    </button>

                    <button type="submit" className="edit-save-btn" disabled={saving}>
                        {saving ? "Updating..." : "Update Category"}
                    </button>
                </div>
            </form>
        </div>
    );
}