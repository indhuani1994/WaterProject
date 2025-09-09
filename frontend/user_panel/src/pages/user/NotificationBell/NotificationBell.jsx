import React, { useState, useEffect } from "react";
import axios from "axios";
import { Bell, Check, Clock, Package, Eye } from "lucide-react";
import "./Notifications.css";
import Header from "../../../components/Header";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'

  // Fetch notifications from API
  useEffect(() => {
    const fetchNotifications = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await axios.get("http://localhost:4000/api/get/notification", {
          headers: { token },
        });
        setNotifications(res.data.notifications);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching notifications:", error.message);
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:4000/api/read/notification/${id}`,
        {},
        { headers: { token } }
      );
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error("Error marking as read:", error.message);
    }
  };


  const markAllAsRead = () => {
    // Mark all notifications as read locally
    const unreadNotifications = notifications.filter(n => !n.read);

    // Update all unread notifications via API
    unreadNotifications.forEach(async (notification) => {
      const token = localStorage.getItem("token");
      try {
        await axios.put(
          `http://localhost:4000/api/read/notification/${notification._id}`,
          { headers: { token } }

        );
      } catch (error) {
        console.error("Error marking notification as read:", error.message);
      }
    });

    // Update local state
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'order_confirmed':
        return <Check className="notification-icon" />;
      case 'order_shipped':
        return <Package className="notification-icon" />;
      case 'order_delivered':
        return <Package className="notification-icon" />;
      case 'payment_received':
        return <Check className="notification-icon" />;
      default:
        return <Bell className="notification-icon" />;
    }
  };

  const getPriorityClass = (priority, type) => {
    // If priority is not provided, determine it based on type
    if (!priority) {
      switch (type) {
        case 'order_confirmed':
          return 'priority-high';
        case 'order_shipped':
          return 'priority-medium';
        case 'order_delivered':
          return 'priority-low';
        case 'payment_received':
          return 'priority-medium';
        default:
          return 'priority-medium';
      }
    }

    switch (priority) {
      case 'high':
        return 'priority-high';
      case 'medium':
        return 'priority-medium';
      case 'low':
        return 'priority-low';
      default:
        return '';
    }
  };


  const formatTime = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="notifications-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="notifications-container">
        <div className="notifications-header">
          <div className="header-content">
            <div className="header-title">
              <Bell size={24} />
              <h2>Notifications</h2>
              {unreadCount > 0 && (
                <span className="unread-badge">{unreadCount}</span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                className="mark-all-btn"
                onClick={markAllAsRead}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="filter-tabs">
            <button
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({notifications.length})
            </button>
            <button
              className={`filter-tab ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
            <button
              className={`filter-tab ${filter === 'read' ? 'active' : ''}`}
              onClick={() => setFilter('read')}
            >
              Read ({notifications.length - unreadCount})
            </button>
          </div>
        </div>

        <div className="notifications-content">
          {filteredNotifications.length > 0 ? (
            <div className="notifications-list">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`notification-item ${notification.read ? 'read' : 'unread'} ${getPriorityClass(notification.priority)}`}
                >
                  <div className="notification-indicator"></div>
                  <div className="notification-icon-wrapper">
                    {getNotificationIcon(notification.type)}
                  </div>

                  <div className="notification-content">
                    <div className="notification-header">
                      <span className="notification-type">
                        {notification.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                      <span className="notification-time">
                        <Clock size={14} />
                        {formatTime(notification.createdAt)}
                      </span>
                    </div>

                    <p className="notification-message">
                      {notification.message}
                    </p>

                    <div className="notification-actions">
                      {notification.type === "order_reminder" ? (
                        <button
                          className="action-btn primary"
                          onClick={() => {
                            markAsRead(notification._id);
                            window.location.href = "/search"; // Navigate to product search
                          }}
                        >
                          <Eye size={16} />
                          View Product
                        </button>
                      ) : (
                        <button
                          className="action-btn primary"
                          onClick={() => {
                            markAsRead(notification._id);
                            window.location.href = "/orders"; // Navigate to order page
                          }}
                        >
                          <Eye size={16} />
                          View Order
                        </button>
                      )}

                      {!notification.read && (
                        <button
                          className="action-btn secondary"
                          onClick={() => markAsRead(notification._id)}
                        >
                          <Check size={16} />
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
              <h3>No notifications found</h3>
              <p>
                {filter === 'unread'
                  ? "You're all caught up! No unread notifications."
                  : filter === 'read'
                    ? "No read notifications to display."
                    : "You don't have any notifications yet."
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Notifications;