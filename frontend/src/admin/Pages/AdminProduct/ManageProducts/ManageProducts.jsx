
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import "./ManageProduct.css";
import { useNavigate } from "react-router-dom";
import URL from "../../../../services/api";

const API_URL = `${URL}/products`;
const CATEGORY_URL = `${URL}/categories`;

export default function ManageProducts() {
    const [products, setProducts] = useState([]);
    const [mainCategories, setMainCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);

    // Search and filters
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [subcategory, setSubcategory] = useState("");
    const [sort, setSort] = useState("");

    // Loading
    const [loading, setLoading] = useState(true);
    const [categoryLoading, setCategoryLoading] = useState(false);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 10;

    const navigate = useNavigate();

    // =====================================
    // FETCH ALL PRODUCTS (ADMIN)
    // =====================================
    const fetchProducts = async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/admin/all`, {
                credentials: "include"
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to fetch products");
            }

            setProducts(result.products || []);

        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // FETCH MAIN CATEGORIES
    // =====================================
    const fetchMainCategories = async () => {
        try {
            const response = await fetch(`${CATEGORY_URL}/main`, {
                credentials: "include"
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to fetch categories");
            }

            setMainCategories(result.categories || []);

        } catch (error) {
            toast.error(error.message);
        }
    };

    // Initial API calls
    useEffect(() => {
        fetchProducts();
        fetchMainCategories();
    }, []);

    // =====================================
    // FETCH SUBCATEGORIES
    // =====================================
    useEffect(() => {
        if (!category) {
            setSubcategories([]);
            return;
        }

        const fetchSubcategories = async () => {
            try {
                setCategoryLoading(true);

                const response = await fetch(
                    `${CATEGORY_URL}/${category}/subcategories`,
                    { credentials: "include" }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to fetch subcategories"
                    );
                }

                setSubcategories(result.subcategories || []);

            } catch (error) {
                toast.error(error.message);
                setSubcategories([]);
            } finally {
                setCategoryLoading(false);
            }
        };

        fetchSubcategories();
    }, [category]);

    // =====================================
    // SEARCH, FILTER AND SORT
    // =====================================
    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Search by product name
        if (search.trim()) {
            result = result.filter((product) =>
                product.name?.toLowerCase().includes(
                    search.trim().toLowerCase()
                )
            );
        }

        // Filter by main category
        if (category) {
            result = result.filter(
                (product) => product.category?._id === category
            );
        }

        // Filter by subcategory
        if (subcategory) {
            result = result.filter(
                (product) => product.subcategory?._id === subcategory
            );
        }

        // Sort by price
        if (sort === "low-high") {
            result.sort((a, b) => a.price - b.price);
        } else if (sort === "high-low") {
            result.sort((a, b) => b.price - a.price);
        }

        return result;
    }, [products, search, category, subcategory, sort]);

    // =====================================
    // RESET PAGE WHEN FILTERS CHANGE
    // =====================================
    useEffect(() => {
        setCurrentPage(1);
    }, [search, category, subcategory, sort]);

    // =====================================
    // PAGINATION CALCULATION
    // =====================================
    const totalPages = Math.ceil(
        filteredProducts.length / productsPerPage
    );

    const startIndex = (currentPage - 1) * productsPerPage;

    const currentProducts = filteredProducts.slice(
        startIndex,
        startIndex + productsPerPage
    );

    // Keep current page valid if products are deleted
    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // =====================================
    // RESET FILTERS
    // =====================================
    const handleReset = () => {
        setSearch("");
        setCategory("");
        setSubcategory("");
        setSort("");
        setCurrentPage(1);
    };

    // =====================================
    // ACTIVATE / DEACTIVATE PRODUCT
    // =====================================
    const handleStatusChange = async (product) => {
        const newStatus = !product.isActive;

        try {
            const response = await fetch(
                `${API_URL}/${product._id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        isActive: newStatus
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Status update failed"
                );
            }

            setProducts((prev) =>
                prev.map((item) =>
                    item._id === product._id
                        ? { ...item, isActive: newStatus }
                        : item
                )
            );

            toast.success(
                newStatus
                    ? "Product activated successfully!"
                    : "Product deactivated successfully!"
            );

        } catch (error) {
            toast.error(error.message);
        }
    };

    // =====================================
    // DELETE PRODUCT
    // =====================================
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                credentials: "include"
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Delete failed");
            }

            setProducts((prev) =>
                prev.filter((product) => product._id !== id)
            );

            toast.success(
                result.message || "Product deleted successfully!"
            );

        } catch (error) {
            toast.error(error.message);
        }
    };

    // =====================================
    // LOADING UI
    // =====================================
    if (loading) {
        return <h2>Loading Products...</h2>;
    }

    // =====================================
    // MAIN UI
    // =====================================
    return (
        <div className="manage-products">

            {/* Heading */}
            <div className="manage-heading">
                <h2>Manage Products</h2>

                <p>
                    Showing {filteredProducts.length} of {products.length} products
                </p>
            </div>

            {/* Search and Filters */}
            <div className="product-filters">

                {/* Search */}
                <input
                    type="search"
                    placeholder="Search product name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                {/* Main Category */}
                <select
                    value={category}
                    onChange={(e) => {
                        setCategory(e.target.value);
                        setSubcategory("");
                    }}
                >
                    <option value="">All Categories</option>

                    {mainCategories.map((item) => (
                        <option key={item._id} value={item._id}>
                            {item.name}
                        </option>
                    ))}
                </select>

                {/* Subcategory */}
                <select
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    disabled={!category || categoryLoading}
                >
                    <option value="">
                        {!category
                            ? "Select Category First"
                            : categoryLoading
                                ? "Loading..."
                                : "All Subcategories"}
                    </option>

                    {subcategories.map((item) => (
                        <option key={item._id} value={item._id}>
                            {item.name}
                        </option>
                    ))}
                </select>

                {/* Price Sorting */}
                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                >
                    <option value="">Default Sorting</option>
                    <option value="low-high">Price: Low to High</option>
                    <option value="high-low">Price: High to Low</option>
                </select>

                {/* Reset */}
                <button
                    type="button"
                    className="reset-filter-btn"
                    onClick={handleReset}
                >
                    Reset
                </button>

            </div>

            {/* Product Table */}
            {filteredProducts.length === 0 ? (
                <p className="no-products">No products found.</p>
            ) : (

                <div className="products-table-wrapper">

                    <table className="products-table">

                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Name</th>
                                <th>Category</th>
                                <th>Subcategory</th>
                                <th>Price</th>
                                <th>Old Price</th>
                                <th>Rating</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {currentProducts.map((product) => (

                                <tr key={product._id}>

                                    {/* Image */}
                                    <td>
                                        <img
                                            src={product.image?.url}
                                            alt={product.name}
                                            className="product-table-image"
                                        />
                                    </td>

                                    {/* Product Details */}
                                    <td>{product.name}</td>

                                    <td>
                                        {product.category?.name || "N/A"}
                                    </td>

                                    <td>
                                        {product.subcategory?.name || "N/A"}
                                    </td>

                                    <td>₹{product.price}</td>

                                    <td>₹{product.oldPrice}</td>

                                    <td>{product.rating}</td>

                                    {/* Status */}
                                    <td>
                                        <span
                                            className={
                                                product.isActive
                                                    ? "status-active"
                                                    : "status-inactive"
                                            }
                                        >
                                            {product.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                    </td>

                                    {/* Actions */}
                                    <td>
                                        <div className="action-buttons">

                                            {/* Edit */}
                                            <button
                                                className="edit-btn"
                                                onClick={() =>
                                                    navigate(
                                                        `/admin/edit-product/${product._id}`
                                                    )
                                                }
                                            >
                                                Edit
                                            </button>

                                            {/* Activate / Deactivate */}
                                            <button
                                                className={
                                                    product.isActive
                                                        ? "deactivate-btn"
                                                        : "activate-btn"
                                                }
                                                onClick={() =>
                                                    handleStatusChange(product)
                                                }
                                            >
                                                {product.isActive
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </button>

                                            {/* Delete */}
                                            <button
                                                className="delete-btn"
                                                onClick={() =>
                                                    handleDelete(product._id)
                                                }
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            )}

            {/* =====================================
                PAGINATION
            ===================================== */}
            {filteredProducts.length > 0 && (

                <div className="pagination">

                    {/* Previous */}
                    <button
                        type="button"
                        onClick={() =>
                            setCurrentPage((prev) => prev - 1)
                        }
                        disabled={currentPage === 1}
                    >
                        Previous
                    </button>

                    {/* Page Numbers */}
                    {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1
                    ).map((page) => (

                        <button
                            type="button"
                            key={page}
                            className={
                                currentPage === page
                                    ? "active-page"
                                    : ""
                            }
                            onClick={() => setCurrentPage(page)}
                        >
                            {page}
                        </button>

                    ))}

                    {/* Next */}
                    <button
                        type="button"
                        onClick={() =>
                            setCurrentPage((prev) => prev + 1)
                        }
                        disabled={currentPage === totalPages}
                    >
                        Next
                    </button>

                </div>
            )}

        </div>
    );
}
