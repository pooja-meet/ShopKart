import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../../Components/ProductCard/ProductCard";
import API_URL from "../../../services/api";
import "./Home.css";

const categories = [
    { name: "All", icon: "🛍️", description: "Explore everything" },
    { name: "Electronics", icon: "💻", description: "Smart technology" },
    { name: "Fashion", icon: "👗", description: "Style your way" },
    { name: "Accessories", icon: "⌚", description: "Complete your look" }
];

function Home() {
    const [products, setProducts] = useState([]);

    const [searchParams] = useSearchParams();

    const search = searchParams.get("search") || "";

    const [category, setCategory] = useState("All");
    const [sortBy, setSortBy] = useState("default");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch products
    useEffect(() => {
        const controller = new AbortController();

        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(`${API_URL}/products`, {
                    signal: controller.signal
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Unable to load products."
                    );
                }

                setProducts(result.products || []);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message || "Something went wrong.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchProducts();

        return () => controller.abort();
    }, []);

    // Filter and sort products

    const normalizeText = (value) =>
        value?.toLowerCase().replace(/['’\s-]/g, "") || "";

    const filteredProducts = useMemo(() => {
        const searchText = normalizeText(search);

        let result = products.filter((product) => {
            const productName = normalizeText(product.name);

            const categoryName = normalizeText(
                typeof product.category === "object"
                    ? product.category?.name
                    : product.category
            );

            const subcategoryName = normalizeText(
                typeof product.subcategory === "object"
                    ? product.subcategory?.name
                    : product.subcategory
            );

            const matchesSearch =
                !searchText ||
                productName.includes(searchText) ||
                categoryName.includes(searchText) ||
                subcategoryName.includes(searchText);

            const matchesCategory =
                category === "All" ||
                categoryName === normalizeText(category);

            const matchesMinPrice =
                minPrice === "" ||
                Number(product.price) >= Number(minPrice);

            const matchesMaxPrice =
                maxPrice === "" ||
                Number(product.price) <= Number(maxPrice);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesMinPrice &&
                matchesMaxPrice
            );
        });

        if (sortBy === "lowToHigh") {
            result.sort((a, b) => a.price - b.price);
        } else if (sortBy === "highToLow") {
            result.sort((a, b) => b.price - a.price);
        } else if (sortBy === "rating") {
            result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        }

        return result;
    }, [products, search, category, minPrice, maxPrice, sortBy]);
    
    // Featured products
    const featuredProducts = useMemo(
        () => [...products]
            .sort((a, b) => (b.rating || 0) - (a.rating || 0))
            .slice(0, 4),
        [products]
    );

    // Clear filters
    const clearFilters = () => {
        setCategory("All");
        setMinPrice("");
        setMaxPrice("");
        setSortBy("default");
    };

    const hasActiveFilters =
        search !== "" ||
        category !== "All" ||
        minPrice !== "" ||
        maxPrice !== "" ||
        sortBy !== "default";

    // Automatic scroll
    useEffect(() => {
        if (!search.trim()) return;

        const timer = setTimeout(() => {
            document.getElementById("products")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, 300);

        return () => clearTimeout(timer);
    }, [search, loading]);

    return (
        <main className="home">

            {/* Hero */}
            <section className="home-hero">
                <div className="hero-content">
                    <span className="hero-eyebrow">
                        <span className="hero-eyebrow-dot"></span>
                        WELCOME TO SHOPKART
                    </span>

                    <h1>
                        Everything You Love.
                        <br />
                        <span>All in One Place.</span>
                    </h1>

                    <p>
                        Discover the latest fashion, electronics and
                        everyday essentials. Find your favourites
                        and enjoy a smarter shopping experience.
                    </p>

                    <div className="hero-actions">
                        <a href="#products" className="hero-primary-btn">
                            Explore Products
                            <span>→</span>
                        </a>

                        <a href="#categories" className="hero-secondary-btn">
                            Browse Categories
                        </a>
                    </div>

                    <div className="hero-highlights">
                        <div>
                            <strong>Quality</strong>
                            <span>Products</span>
                        </div>
                        <div>
                            <strong>Great</strong>
                            <span>Prices</span>
                        </div>
                        <div>
                            <strong>Easy</strong>
                            <span>Shopping</span>
                        </div>
                    </div>
                </div>

                <div className="hero-visual" aria-hidden="true">
                    <div className="hero-circle hero-circle-one"></div>
                    <div className="hero-circle hero-circle-two"></div>

                    <div className="hero-shopping-card">
                        <div className="hero-bag">🛍️</div>
                        <span>YOUR FAVOURITES</span>
                        <strong>Just a click away.</strong>
                    </div>

                    <div className="hero-floating hero-float-top">
                        <span>✨</span>
                        <div>
                            <strong>Discover More</strong>
                            <small>Explore our collection</small>
                        </div>
                    </div>

                    <div className="hero-floating hero-float-bottom">
                        <span>🛒</span>
                        <div>
                            <strong>Happy Shopping</strong>
                            <small>Made easy for you</small>
                        </div>
                    </div>
                </div>
            </section>

            {/* Benefits */}
            <section className="home-benefits">
                <div className="benefit-item">
                    <span className="benefit-icon">🚚</span>
                    <div>
                        <strong>Convenient Shopping</strong>
                        <p>Shop from anywhere</p>
                    </div>
                </div>

                <div className="benefit-item">
                    <span className="benefit-icon">🔒</span>
                    <div>
                        <strong>Secure Experience</strong>
                        <p>Shop with confidence</p>
                    </div>
                </div>

                <div className="benefit-item">
                    <span className="benefit-icon">💳</span>
                    <div>
                        <strong>Easy Checkout</strong>
                        <p>Simple order process</p>
                    </div>
                </div>

                <div className="benefit-item">
                    <span className="benefit-icon">🎁</span>
                    <div>
                        <strong>Great Collections</strong>
                        <p>Something for everyone</p>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="home-categories" id="categories">
                <div className="home-section-heading">
                    <div>
                        <span className="home-section-tag">
                            EXPLORE SHOPKART
                        </span>
                        <h2>Shop By Category</h2>
                        <p>Find exactly what you are looking for.</p>
                    </div>
                </div>

                <div className="home-category-grid">
                    {categories.slice(1).map((item) => (
                        <button
                            type="button"
                            className={`home-category-card ${category === item.name ? "selected" : ""
                                }`}
                            key={item.name}
                            onClick={() => {
                                setCategory(item.name);
                                document.getElementById("products")?.scrollIntoView({
                                    behavior: "smooth"
                                });
                            }}
                        >
                            <span className="category-card-icon">
                                {item.icon}
                            </span>

                            <span className="category-card-content">
                                <strong>{item.name}</strong>
                                <small>{item.description}</small>
                            </span>

                            <span className="category-card-arrow">→</span>
                        </button>
                    ))}
                </div>
            </section>

            {/* Featured Products */}
            {!loading && !error && featuredProducts.length > 0 && (
                <section className="home-featured">
                    <div className="home-section-heading">
                        <div>
                            <span className="home-section-tag">
                                HANDPICKED FOR YOU
                            </span>
                            <h2>Featured Products</h2>
                            <p>Take a look at some of our popular picks.</p>
                        </div>

                        <a href="#products" className="home-text-link">
                            View All Products →
                        </a>
                    </div>

                    <div className="product-grid featured-grid">
                        {featuredProducts.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* All Products */}
            <section className="home-products" id="products">
                <div className="home-section-heading">
                    <div>
                        <span className="home-section-tag">
                            OUR COLLECTION
                        </span>
                        <h2>Find Your Favourite</h2>
                        <p>
                            Explore our collection and discover
                            something you will love.
                        </p>
                    </div>

                    {!loading && !error && (
                        <span className="product-count">
                            {filteredProducts.length} Products
                        </span>
                    )}
                </div>

                {/* Search */}
                {/* <div className="home-search">
                    <span className="search-icon">⌕</span>

                    <input
                        type="search"
                        placeholder="Search products by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Search products"
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                        >
                            Clear
                        </button>
                    )}
                </div> */}

                {/* Category filters */}
                <div className="category-list">
                    {categories.map((item) => (
                        <button
                            type="button"
                            key={item.name}
                            className={category === item.name ? "active" : ""}
                            onClick={() => setCategory(item.name)}
                        >
                            {item.icon} {item.name}
                        </button>
                    ))}
                </div>

                {/* Filters */}
                <div className="filter-panel">
                    <div className="filter-title">
                        <span>☷</span>
                        <strong>Filter Products</strong>
                    </div>

                    <div className="price-filter">
                        <label htmlFor="min-price">Minimum Price</label>
                        <input
                            id="min-price"
                            type="number"
                            min="0"
                            placeholder="₹ Min"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                        />
                    </div>

                    <div className="price-filter">
                        <label htmlFor="max-price">Maximum Price</label>
                        <input
                            id="max-price"
                            type="number"
                            min="0"
                            placeholder="₹ Max"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                        />
                    </div>

                    <div className="sort-container">
                        <label htmlFor="sort-products">Sort By</label>
                        <select
                            id="sort-products"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="default">Recommended</option>
                            <option value="lowToHigh">
                                Price: Low to High
                            </option>
                            <option value="highToLow">
                                Price: High to Low
                            </option>
                            <option value="rating">Top Rated</option>
                        </select>
                    </div>

                    <button
                        type="button"
                        className="clear-filter-btn"
                        onClick={clearFilters}
                        disabled={!hasActiveFilters}
                    >
                        Reset Filters
                    </button>
                </div>

                {/* Product results */}
                {loading ? (
                    <div className="home-message">
                        <div className="home-loader"></div>
                        <p>Finding the best products for you...</p>
                    </div>
                ) : error ? (
                    <div className="home-message error-message">
                        <span className="message-icon">!</span>
                        <h3>Unable to load products</h3>
                        <p>{error}</p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                        >
                            Try Again
                        </button>
                    </div>
                ) : filteredProducts.length > 0 ? (
                    <div className="product-grid">
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="home-empty">
                        <span>🔍</span>
                        <h3>No Products Found</h3>
                        <p>
                            We couldn't find products matching your
                            filters. Try another search or category.
                        </p>
                        <button
                            type="button"
                            onClick={clearFilters}
                        >
                            Clear Filters
                        </button>
                    </div>
                )}
            </section>

            {/* Bottom promotional section */}
            <section className="home-promo">
                <div>
                    <span>YOUR SHOPPING JOURNEY STARTS HERE</span>
                    <h2>Good Finds. Great Prices. Happy Shopping.</h2>
                    <p>
                        Explore the ShopKart collection and find
                        products that fit your everyday needs.
                    </p>
                </div>

                <a href="#products">Start Shopping →</a>
            </section>

        </main>
    );
}

export default Home;
