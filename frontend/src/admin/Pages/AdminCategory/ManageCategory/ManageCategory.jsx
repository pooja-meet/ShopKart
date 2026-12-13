
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import API_URL from "../../../../services/api";
import "./ManageCategory.css";

export default function ManageCategory() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);

    const fetchCategories = async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/categories`, {
                method: "GET",
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to fetch categories");
            }

            setCategories(data.categories || []);

        } catch (error) {
            console.error("Fetch Categories Error:", error);
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleDelete = async (id, name) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${name}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);

            const response = await fetch(`${API_URL}/categories/${id}`, {
                method: "DELETE",
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to delete category");
            }

            toast.success(data.message);
            await fetchCategories();

        } catch (error) {
            console.error("Delete Category Error:", error);
            toast.error(error.message);
        } finally {
            setDeletingId(null);
        }
    };

    if (loading) {
        return <div className="category-loading">Loading categories...</div>;
    }

    return (
        <div className="manage-categories-page">

            <div className="manage-categories-header">
                <div>
                    <h2>Manage Categories</h2>
                    <p>View and manage your ShopKart categories.</p>
                </div>

                <div className="category-header-actions">
                    <Link
                        to="/admin/categories/import"
                        className="category-import-btn"
                    >
                        Import Excel
                    </Link>

                    <Link
                        to="/admin/categories/add"
                        className="category-add-btn"
                    >
                        + Add Category
                    </Link>
                </div>
            </div>

            <div className="category-summary">
                <div className="category-summary-card">
                    <span>Total Categories</span>
                    <strong>{categories.length}</strong>
                </div>

                <div className="category-summary-card">
                    <span>Main Categories</span>
                    <strong>
                        {categories.filter(
                            category => !category.parentCategory
                        ).length}
                    </strong>
                </div>

                <div className="category-summary-card">
                    <span>Subcategories</span>
                    <strong>
                        {categories.filter(
                            category => category.parentCategory
                        ).length}
                    </strong>
                </div>
            </div>

            <div className="category-table-container">
                <table className="category-table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Category Name</th>
                            <th>Slug</th>
                            <th>Parent Category</th>
                            <th>Order</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {categories.length > 0 ? (
                            categories.map((category, index) => (
                                <tr key={category._id}>
                                    <td>{index + 1}</td>

                                    <td className="category-name-cell">
                                        {category.parentCategory && (
                                            <span className="subcategory-indicator">
                                                ↳
                                            </span>
                                        )}
                                        {category.name}
                                    </td>

                                    <td>{category.slug}</td>

                                    <td>
                                        {category.parentCategory?.name || "Main Category"}
                                    </td>

                                    <td>{category.order}</td>

                                    <td>
                                        <span
                                            className={
                                                category.isActive
                                                    ? "category-status active"
                                                    : "category-status inactive"
                                            }
                                        >
                                            {category.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="category-actions">
                                            <Link
                                                to={`/admin/categories/edit/${category._id}`}
                                                className="category-edit-btn"
                                            >
                                                Edit
                                            </Link>

                                            <button
                                                type="button"
                                                className="category-delete-btn"
                                                onClick={() =>
                                                    handleDelete(
                                                        category._id,
                                                        category.name
                                                    )
                                                }
                                                disabled={deletingId === category._id}
                                            >
                                                {deletingId === category._id
                                                    ? "Deleting..."
                                                    : "Delete"}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" className="empty-categories">
                                    No categories found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}
