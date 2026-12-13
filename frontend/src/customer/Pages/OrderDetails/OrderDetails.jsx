
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";

import API_URL from "../../../services/api";
import { useAuth } from "../../../Context/AuthContext";

import "./OrderDetails.css";

const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

const formatDateTime = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
};

const trackingSteps = [
    "Pending",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered"
];

function OrderTracking({ status }) {
    if (status === "Cancelled") {
        return (
            <div className="details-cancelled">
                ✕ Order Cancelled
            </div>
        );
    }

    const currentStep = trackingSteps.indexOf(status);

    return (
        <div className="details-tracking">
            {trackingSteps.map((step, index) => {
                const completed = currentStep >= index;

                return (
                    <div
                        className={`details-tracking-step ${completed ? "completed" : ""
                            }`}
                        key={step}
                    >
                        <span className="details-tracking-circle">
                            {completed ? "✓" : index + 1}
                        </span>

                        <p>
                            {step === "Pending" ? "Order Placed" : step}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}

export default function OrderDetails() {
    const { id } = useParams();
    const { user, loading: authLoading } = useAuth();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            setOrder(null);
            setError("");
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        const fetchOrder = async () => {
            try {
                setLoading(true);
                setError("");
                setOrder(null);

                const response = await fetch(
                    `${API_URL}/orders/my-orders`,
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store",
                        signal: controller.signal
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Failed to fetch order"
                    );
                }

                const selectedOrder = (result.orders || []).find(
                    (item) => item._id === id
                );

                if (!selectedOrder) {
                    setError("Order not found");
                    return;
                }

                setOrder(selectedOrder);

            } catch (error) {
                if (error.name !== "AbortError") {
                    setError(error.message || "Something went wrong");
                    toast.error(error.message || "Failed to load order");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchOrder();

        return () => controller.abort();

    }, [id, user, authLoading]);

    if (authLoading || loading) {
        return (
            <p className="details-message">
                Loading order details...
            </p>
        );
    }

    if (!user) {
        return (
            <div className="details-message">
                <h2>Please login first</h2>
                <Link to="/login">Login</Link>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="details-message">
                <h2>{error || "Order not found"}</h2>
                <Link to="/my-orders">
                    Back to My Orders
                </Link>
            </div>
        );
    }

    const history = order.statusHistory?.length
        ? order.statusHistory
        : [
            {
                status: "Pending",
                updatedAt: order.createdAt
            }
        ];

    const address = order.shippingAddress || {};

    return (
        <main className="order-details-container">

            <Link to="/my-orders" className="back-orders-link">
                ← Back to My Orders
            </Link>

            {/* Order Header */}
            <div className="details-heading">
                <div>
                    <h1>Order Details</h1>

                    <p>
                        Order #{order._id.slice(-8).toUpperCase()}
                    </p>

                    <p>
                        Ordered on {formatDateTime(order.createdAt)}
                    </p>
                </div>

                <span
                    className={`order-status ${order.orderStatus?.toLowerCase().replaceAll(" ", "-")
                        }`}
                >
                    {order.orderStatus}
                </span>
            </div>

            {/* Tracking */}
            <section className="details-section">
                <h2>Order Tracking</h2>

                <OrderTracking status={order.orderStatus} />
            </section>

            {/* Status History */}
            <section className="details-section">
                <h2>Order Status History</h2>

                <div className="details-history">
                    {history.map((item, index) => (
                        <div
                            className="details-history-item"
                            key={`${item.status}-${index}`}
                        >
                            <span>✓</span>

                            <div>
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
            </section>

            {/* Products */}
            <section className="details-section">
                <h2>Ordered Products</h2>

                {order.items?.map((item, index) => (
                    <div
                        className="details-product"
                        key={item.product || index}
                    >
                        {item.image ? (
                            <img
                                src={item.image}
                                alt={item.name}
                            />
                        ) : (
                            <div className="details-product-placeholder">
                                No Image
                            </div>
                        )}

                        <div>
                            <h3>{item.name}</h3>
                            <p>Quantity: {item.quantity}</p>
                            <p>Price: {formatPrice(item.price)}</p>
                        </div>

                        <strong>
                            {formatPrice(item.price * item.quantity)}
                        </strong>
                    </div>
                ))}
            </section>

            {/* Shipping Address */}
            <section className="details-section">
                <h2>Delivery Address</h2>

                <div className="details-address">
                    <h3>{address.name}</h3>
                    <p>{address.phone}</p>
                    <p>{address.address}</p>

                    <p>
                        {address.city}, {address.state} - {address.pincode}
                    </p>
                </div>
            </section>

            {/* Payment and Summary */}
            <section className="details-section">
                <h2>Payment Information</h2>

                <p>
                    Payment Method: <strong>{order.paymentMethod}</strong>
                </p>

                <p>
                    Payment Status: <strong>{order.paymentStatus}</strong>
                </p>

                <div className="details-total">
                    <p>
                        Subtotal
                        <span>{formatPrice(order.subtotal)}</span>
                    </p>

                    <p>
                        Delivery
                        <span>
                            {order.deliveryCharge === 0
                                ? "FREE"
                                : formatPrice(order.deliveryCharge)}
                        </span>
                    </p>

                    <h3>
                        Total Amount
                        <span>{formatPrice(order.totalAmount)}</span>
                    </h3>
                </div>
            </section>

        </main>
    );
}
