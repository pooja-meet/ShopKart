
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import "./Dashboard.css";

const API_URL = import.meta.env.VITE_API_URL;

const COLORS = [
    "#F97316",
    "#3B82F6",
    "#8B5CF6",
    "#16A34A",
    "#EF4444",
    "#64748B"
];

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalUsers: 0,
        totalSales: 0
    });

    const [monthlySales, setMonthlySales] = useState([]);
    const [orderStatus, setOrderStatus] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchDashboardStats = useCallback(async (refresh = false) => {
        try {
            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await fetch(
                `${API_URL}/admin/dashboard/stats`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to fetch dashboard"
                );
            }

            setStats(result.stats);
            setMonthlySales(result.charts.monthlySales);
            setOrderStatus(result.charts.orderStatus);

        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardStats();
    }, [fetchDashboardStats]);

    const formatCurrency = (value) =>
        `₹${Number(value).toLocaleString("en-IN")}`;

    const cards = [
        {
            title: "Total Products",
            value: stats.totalProducts,
            icon: "📦",
            className: "products"
        },
        {
            title: "Total Orders",
            value: stats.totalOrders,
            icon: "🛒",
            className: "orders"
        },
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: "👥",
            className: "users"
        },
        {
            title: "Total Sales",
            value: formatCurrency(stats.totalSales),
            icon: "💰",
            className: "sales"
        }
    ];

    if (loading) {
        return (
            <div className="dashboard-loading">
                Loading Dashboard...
            </div>
        );
    }

    return (
        <div className="dashboard">

            {/* Heading */}

            <div className="dashboard-heading">
                <div>
                    <h2>Dashboard Overview</h2>
                    <p>Welcome to ShopKart Admin Panel</p>
                </div>

                <button
                    className="dashboard-refresh-btn"
                    onClick={() => fetchDashboardStats(true)}
                    disabled={refreshing}
                    type="button"
                >
                    {refreshing ? "Refreshing..." : "↻ Refresh"}
                </button>
            </div>

            {/* Statistics Cards */}

            <div className="dashboard-stats">
                {cards.map((item) => (
                    <div
                        className={`stat-card ${item.className}`}
                        key={item.title}
                    >
                        <div className="stat-info">
                            <p>{item.title}</p>
                            <h2>{item.value}</h2>
                        </div>

                        <span className="stat-icon">
                            {item.icon}
                        </span>
                    </div>
                ))}
            </div>

            {/* Charts */}

            <div className="dashboard-charts">

                {/* Monthly Sales */}

                <div className="chart-card">
                    <div className="chart-heading">
                        <h3>Monthly Sales</h3>
                        <p>Delivered order sales · Last 6 months</p>
                    </div>

                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={monthlySales}
                                margin={{
                                    top: 15,
                                    right: 10,
                                    left: 5,
                                    bottom: 5
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#cbd5e1"
                                />

                                <XAxis
                                    dataKey="month"
                                    tick={{ fontSize: 12 }}
                                />

                                <YAxis
                                    tickFormatter={(value) =>
                                        `₹${value.toLocaleString("en-IN")}`
                                    }
                                    tick={{ fontSize: 11 }}
                                    width={75}
                                />

                                <Tooltip
                                    formatter={(value) => [
                                        formatCurrency(value),
                                        "Sales"
                                    ]}
                                />

                                <Bar
                                    dataKey="sales"
                                    fill="#F97316"
                                    radius={[6, 6, 0, 0]}
                                    maxBarSize={55}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Order Status */}

                <div className="chart-card">
                    <div className="chart-heading">
                        <h3>Order Status</h3>
                        <p>Order distribution by status</p>
                    </div>

                    <div className="chart-container">
                        {orderStatus.length === 0 ? (
                            <p className="no-chart-data">
                                No orders available
                            </p>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={orderStatus}
                                        dataKey="orders"
                                        nameKey="status"
                                        cx="50%"
                                        cy="45%"
                                        outerRadius="72%"
                                        innerRadius="42%"
                                        paddingAngle={3}
                                        label={({ percent }) =>
                                            `${(percent * 100).toFixed(0)}%`
                                        }
                                    >
                                        {orderStatus.map((item, index) => (
                                            <Cell
                                                key={item.status}
                                                fill={COLORS[index % COLORS.length]}
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip />

                                    <Legend
                                        verticalAlign="bottom"
                                        height={45}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

            </div>

        </div>
    );
}
