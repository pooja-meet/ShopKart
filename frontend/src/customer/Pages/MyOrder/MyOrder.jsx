
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import "./MyOrders.css";
import API_URL from "../../../services/api";

const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

const formatDateTime = (date) =>
    new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

const trackingSteps = [
    "Pending",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered"
];

function OrderTracking({ status }) {
    const currentStep = trackingSteps.indexOf(status);

    if (status === "Cancelled") {
        return (
            <div className="order-tracking cancelled-tracking">
                <div className="cancelled-message">
                    <span>✕</span>
                    <strong>Order Cancelled</strong>
                </div>
            </div>
        );
    }

    return (
        <div className="order-tracking">

            <h4>Order Tracking</h4>

            <div className="tracking-timeline">

                {trackingSteps.map((step, index) => {
                    const completed = currentStep >= index;

                    return (
                        <div
                            className={`tracking-step ${completed ? "completed" : ""
                                }`}
                            key={step}
                        >

                            <div className="tracking-circle">
                                {completed ? "✓" : index + 1}
                            </div>

                            {index !== trackingSteps.length - 1 && (
                                <div
                                    className={`tracking-line ${currentStep > index ? "active" : ""
                                        }`}
                                />
                            )}

                            <div className="tracking-label">
                                {step === "Pending"
                                    ? "Order Placed"
                                    : step}
                            </div>

                        </div>
                    );
                })}

            </div>

            {currentStep === -1 && (
                <p className="tracking-note">
                    Order status: {status}
                </p>
            )}

        </div>
    );
}

function OrderStatusHistory({ order }) {
    const history = order.statusHistory || [];

    // Older orders may not have status history yet
    const historyToShow = history.length > 0
        ? history
        : [{
            status: "Pending",
            updatedAt: order.createdAt
        }];

    return (
        <div className="order-status-history">
            <h4>Order Status History</h4>

            <div className="history-list">
                {historyToShow.map((item, index) => (
                    <div className="history-item" key={index}>
                        <span className="history-dot">✓</span>

                        <div className="history-info">
                            <strong>
                                {item.status === "Pending"
                                    ? "Order Placed"
                                    : item.status}
                            </strong>

                            <p>
                                {formatDateTime(item.updatedAt)}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [refreshing, setRefreshing] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);


    useEffect(() => {
        let active = true;
        let inFlight = false;

        const fetchOrders = async (initial = false) => {
            if (inFlight) return;

            inFlight = true;

            if (initial) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            try {
                const response = await fetch(
                    `${API_URL}/orders/my-orders`,
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store"
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Failed to fetch orders"
                    );
                }

                if (active) {
                    setOrders(result.orders || []);
                    setError("");
                }

            } catch (error) {
                if (active) {
                    console.error("My Orders Error:", error);

                    if (initial) {
                        setError(error.message);
                        toast.error(error.message);
                    }
                }

            } finally {
                inFlight = false;

                if (active) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }
        };

        // First API call
        fetchOrders(true);

        // Automatically refresh every 30 seconds
        const interval = setInterval(() => {
            fetchOrders(false);
        }, 30000);

        return () => {
            active = false;
            clearInterval(interval);
        };

    }, [refreshKey]);

    if (loading) {
        return (
            <div className="my-orders-message">
                <p>Loading your orders...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="my-orders-message">
                <h2>Unable to load orders</h2>
                <p>{error}</p>

                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <main className="my-orders-container">

            <div className="my-orders-heading">
                <div>
                    <h1>My Orders</h1>
                    <p>Track and manage your purchases</p>
                </div>

                <button
                    className="refresh-orders-btn"
                    onClick={() => setRefreshKey((prev) => prev + 1)}
                    disabled={refreshing}
                >
                    {refreshing ? "Refreshing..." : "↻ Refresh Orders"}
                </button>
            </div>

            {orders.length === 0 ? (
                <section className="no-orders">
                    <div className="no-orders-icon">📦</div>
                    <h2>No orders yet!</h2>

                    <p>
                        You haven't placed any orders yet.
                        Start shopping to see your orders here.
                    </p>

                    <Link to="/" className="shop-now-btn">
                        Start Shopping
                    </Link>
                </section>
            ) : (
                <div className="orders-list">

                    {orders.map((order) => (
                        <article
                            className="order-card"
                            key={order._id}
                        >

                            <div className="order-card-header">
                                <Link
                                    to={`/order-details/${order._id}`}
                                    className="view-order-details-btn"
                                >
                                    View Details
                                </Link>
                                <div>
                                    <h3>
                                        Order #{order._id.slice(-8).toUpperCase()}
                                    </h3>

                                    <p>
                                        Ordered on {formatDate(order.createdAt)}
                                    </p>
                                </div>

                                <span
                                    className={`order-status ${order.orderStatus?.toLowerCase()}`}
                                >
                                    {order.orderStatus}
                                </span>

                            </div>

                            {/* Order Tracking */}
                            <OrderTracking status={order.orderStatus} />
                            <OrderStatusHistory order={order} />

                            <div className="order-products">

                                {order.items.map((item, index) => (
                                    <div
                                        className="order-product"
                                        key={`${item.product}-${index}`}
                                    >

                                        <img
                                            src={item.image}
                                            alt={item.name}
                                        />

                                        <div className="order-product-info">
                                            <h4>{item.name}</h4>

                                            <p>
                                                Quantity: {item.quantity}
                                            </p>

                                            <p>
                                                Price: {formatPrice(item.price)}
                                            </p>
                                        </div>

                                        <strong>
                                            {formatPrice(
                                                item.price * item.quantity
                                            )}
                                        </strong>

                                    </div>
                                ))}

                            </div>

                            <div className="order-card-footer">

                                <div className="order-payment">
                                    <p>
                                        Payment: {order.paymentMethod}
                                    </p>

                                    <p>
                                        Payment Status: {order.paymentStatus}
                                    </p>
                                </div>

                                <div className="order-total">

                                    <p>
                                        Subtotal: {formatPrice(order.subtotal)}
                                    </p>

                                    <p>
                                        Delivery: {order.deliveryCharge === 0
                                            ? "FREE"
                                            : formatPrice(order.deliveryCharge)}
                                    </p>

                                    <h3>
                                        Total: {formatPrice(order.totalAmount)}
                                    </h3>

                                </div>

                            </div>

                        </article>
                    ))}

                </div>
            )}

        </main>
    );
}
