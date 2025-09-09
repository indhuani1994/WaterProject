import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bell, Package, Eye } from "lucide-react";
import "./Notifications.css";
import Header from "../../../../components/Header";

const AdminNotifications = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // 'all', 'unread', 'read'

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get("http://localhost:4000/api/admin/order", {
        headers: { token },
      });

      // Add local "read" property if backend doesn’t return it
      const formattedOrders = (res.data.order || [])
        .map((o) => ({ ...o, read: o.isRead|| false }))
        .reverse(); // latest first

      setOrders(formattedOrders);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching orders:", error.message);
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:4000/api/order/${id}/mark-read`,
        {},
        { headers: { token } }
      );

      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, read: true } : o))
      );
    } catch (error) {
      console.error("Error marking as read:", error.message);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        "http://localhost:4000/api/order/mark-all-read",
        {},
        { headers: { token } }
      );

      setOrders((prev) => prev.map((o) => ({ ...o, read: true })));
    } catch (error) {
      console.error("Error marking all as read:", error.message);
    }
  };

  const formatTime = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const filteredOrders = orders.filter((o) => {
    if (filter === "unread") return !o.read;
    if (filter === "read") return o.read;
    return true;
  });

  const unreadCount = orders.filter((o) => !o.read).length;

  if (loading) {
    return (
      <div className="notifications-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="notifications-container">
      <div className="notifications-header">
        <div className="header-content">
          <div className="header-title">
            <Bell size={24} />
            <h2>New Orders</h2>
            {unreadCount > 0 && (
              <span className="unread-badge">{unreadCount}</span>
            )}
          </div>
          {unreadCount > 0 && (
            <button className="mark-all-btn" onClick={markAllAsRead}>
              Mark all as read
            </button>
          )}
        </div>

        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All ({orders.length})
          </button>
          <button
            className={`filter-tab ${filter === "unread" ? "active" : ""}`}
            onClick={() => setFilter("unread")}
          >
            Unread ({unreadCount})
          </button>
          <button
            className={`filter-tab ${filter === "read" ? "active" : ""}`}
            onClick={() => setFilter("read")}
          >
            Read ({orders.length - unreadCount})
          </button>
        </div>
      </div>

      <div className="notifications-content">
        {filteredOrders.length > 0 ? (
          <div className="notifications-list">
            {filteredOrders.map((order) => (
              <div
                key={order._id}
                className={`notification-item ${order.read ? "read" : "unread"}`}
              >
                <div className="notification-indicator"></div>
                <div className="notification-icon-wrapper">
                  <Package className="notification-icon" />
                </div>

                <div className="notification-content">
                  <div className="notification-header">
                    <span className="notification-type">New Order</span>
                    <span className="notification-time">
                      {formatTime(order.createdAt)}
                    </span>
                  </div>

                  {/* 🔹 Order Details */}
                  <p className="notification-message">
                    <strong>User:</strong> {order.user?.name || "N/A"} <br />
                    <strong>Total:</strong> ${order.totalPrice} <br />
                    <strong>Items:</strong>{" "}
                    {order.items
                      .map(
                        (i) => `${i.quantity}x ${i.productId?.name || "Product"}`
                      )
                      .join(", ")}
                  </p>

                  <div className="notification-actions">
                    <button
                      className="action-btn primary"
                      onClick={() => {
                        markAsRead(order._id);
                        window.location.href = "/admin/orders";
                      }}
                    >
                      <Eye size={16} />
                      View Order
                    </button>

                    {!order.read && (
                      <button
                        className="action-btn secondary"
                        onClick={() => markAsRead(order._id)}
                      >
                        Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Bell size={48} />
            <h3>No new orders</h3>
            <p>You're all caught up! No new order notifications.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminNotifications;
