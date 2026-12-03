import { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const adminName = localStorage.getItem("adminName") || "Admin";

  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [statsResponse, ordersResponse] = await Promise.all([
          api.get("/admin/dashboard/stats"),
          api.get("/admin/orders?page=0&size=5"),
        ]);

        if (isMounted) {
          setStats(statsResponse.data);
          setRecentOrders(ordersResponse.data.content || []);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error.response?.data?.message ||
              "Unable to load dashboard data. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const statCards = [
    {
      title: "Total Revenue",
      value: formatCurrency(stats?.totalRevenue),
      description: "Revenue from paid orders",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      description: "Orders received",
    },
    {
      title: "Total Customers",
      value: stats?.totalCustomers ?? 0,
      description: "Registered customers",
    },
    {
      title: "Total Products",
      value: stats?.totalProducts ?? 0,
      description: "Products in store",
    },
  ];

  return (
    <section className="admin-content">
      <div className="admin-welcome">
        <div>
          <span>WELCOME BACK</span>
          <h1>Good morning, {adminName}.</h1>
          <p>Here's what's happening with your store today.</p>
        </div>

        <span className="admin-date">
          {new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </span>
      </div>

      <div className="admin-section-heading">
        <h3>Store Overview</h3>
        <span>YOUR BUSINESS AT A GLANCE</span>
      </div>

      <div className="admin-stats-grid">
        {statCards.map((card) => (
          <div className="admin-stat-card" key={card.title}>
            <span className="admin-stat-title">{card.title}</span>
            <h2>{loading ? "..." : card.value}</h2>
            <p>{card.description}</p>
          </div>
        ))}
      </div>

      {error && <div className="admin-dashboard-error">{error}</div>}

      <section className="admin-recent-orders">
        <div className="admin-section-heading">
          <h3>Recent Orders</h3>
          <span>LATEST STORE ACTIVITY</span>
        </div>

        {loading ? (
          <div className="admin-empty-state">
            <p>Loading recent orders...</p>
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="admin-empty-state">
            <h3>No orders to display</h3>
            <p>Customer orders will appear here once received.</p>
          </div>
        ) : (
          <div className="admin-orders-table-wrapper">
            <table className="admin-orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td>{order.orderNumber}</td>

                    <td>
                      <strong>{order.customerName || "Customer"}</strong>
                      <span className="admin-order-email">
                        {order.customerEmail}
                      </span>
                    </td>

                    <td>{formatDate(order.createdAt)}</td>
                    <td>{formatCurrency(order.totalAmount)}</td>

                    <td>
                      <span
                        className={`admin-order-badge ${order.paymentStatus?.toLowerCase()}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-order-badge ${order.status?.toLowerCase()}`}
                      >
                        {order.status?.replaceAll("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default AdminDashboard;
