
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "./ManageOrders.css";

const API_URL = import.meta.env.VITE_API_URL;

const statuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
];

export default function ManageOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    // Fetch all orders
    const fetchOrders = async () => {
        try {
            const response = await fetch(`${API_URL}/orders/admin/all`, {
                method: "GET",
                credentials: "include",
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch orders");
            }

            setOrders(result.orders || []);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // Update order status
    const handleStatusUpdate = async (orderId, status) => {
        try {
            setUpdatingId(orderId);

            const response = await fetch(
                `${API_URL}/orders/admin/${orderId}/status`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Status update failed");
            }

            toast.success("Order status updated!");

            setOrders((prevOrders) =>
                prevOrders.map((order) =>
                    order._id === orderId
                        ? { ...order, orderStatus: result.order.orderStatus }
                        : order
                )
            );
        } catch (error) {
            toast.error(error.message);
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return <h2>Loading Orders...</h2>;
    }

    return (
        <div className="manage-orders">
            <h1>Manage Orders</h1>

            <p className="order-count">
                Total Orders: {orders.length}
            </p>

            {orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                <div className="orders-table-wrapper">
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Amount</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map((order) => (
                                <tr key={order._id}>
                                    <td>{order._id.slice(-8)}</td>

                                    <td>
                                        {order.user?.name}
                                        <br />
                                        <small>{order.user?.email}</small>
                                    </td>

                                    <td>
                                        {order.items.map((item) => (
                                            <div key={item._id}>
                                                {item.name}
                                            </div>
                                        ))}
                                    </td>

                                    <td>
                                        {order.items.reduce(
                                            (total, item) => total + item.quantity,
                                            0
                                        )}
                                    </td>

                                    <td>₹{order.totalAmount}</td>

                                    <td>
                                        {order.paymentMethod}
                                        <br />
                                        <small>{order.paymentStatus}</small>
                                    </td>

                                    <td>
                                        <select
                                            value={order.orderStatus}
                                            onChange={(e) =>
                                                setOrders((prevOrders) =>
                                                    prevOrders.map((item) =>
                                                        item._id === order._id
                                                            ? { ...item, orderStatus: e.target.value }
                                                            : item
                                                    )
                                                )
                                            }
                                        >
                                            {statuses.map((status) => (
                                                <option key={status} value={status}>
                                                    {status}
                                                </option>
                                            ))}
                                        </select>
                                    </td>

                                    <td>
                                        <button
                                            disabled={updatingId === order._id}
                                            onClick={() =>
                                                handleStatusUpdate(order._id, order.orderStatus)
                                            }
                                        >
                                            {updatingId === order._id ? "Updating..." : "Update"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
