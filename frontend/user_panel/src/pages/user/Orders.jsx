import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../user/order.css';
import Header from '../../components/Header';
import StarRating from '../../components/StarRating';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({});
  const [routes, setRoutes] = useState({});

  // store feedback form per order
  useEffect(() => {
    const fetchOrdersAndRoutes = async () => {
      const token = localStorage.getItem('token');
      try {
        setLoading(true);

        // fetch orders
        const ordersRes = await axios.get('http://localhost:4000/api/user/order', { headers: { token } });
        const sortedOrders = (ordersRes.data.order || []).sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setOrders(sortedOrders);

        // fetch all map routes
        const mapsRes = await axios.get('http://localhost:4000/api/maps', { headers: { token } });
        const allMaps = mapsRes.data.maps;

        // compare each order address with map routes
        const routesPerOrder = {};
        sortedOrders.forEach(order => {
          const matchedRoutes = allMaps.filter(
            map => map?.to?.toLowerCase() === order?.area?.toLowerCase()
          );

          if (matchedRoutes.length > 0) {
            // sort by km ascending (shortest first)
            matchedRoutes.sort((a, b) => a.km - b.km);
          }
          routesPerOrder[order._id] = matchedRoutes;
        });

        setRoutes(routesPerOrder);
      } catch (err) {
        console.error(err);
        setError('Failed to load orders or routes');
      } finally {
        setLoading(false);
      }
    };

    fetchOrdersAndRoutes();
  }, []);


  const handleFeedbackChange = (orderId, field, value) => {
    setFeedback(prev => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        [field]: value,
      }
    }));
  };

  const submitFeedback = async (orderId) => {
    const token = localStorage.getItem('token');
    try {
      const { message, rating } = feedback[orderId] || {};
      if (!message || !rating) {
        alert("all feilds are required")
      }
      await axios.post(
        'http://localhost:4000/api/feedback',
        { message, rating, orderId },
        { headers: { token } }
      );
      alert('Feedback submitted successfully');
      setFeedback(prev => ({ ...prev, [orderId]: {} }));
    } catch (err) {
      console.error(err);
      alert('Failed to submit feedback');
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner" />
        <p>Loading your orders...</p>
      </div>
    );
  }

  if (error) {
    return <div className="error-msg">{error}</div>;
  }

  if (orders.length === 0) {
    return (
      <div>
        <Header />
        <div className="empty-msg">No orders found.</div>
      </div>
    );
  }
  const cancelOrder = async (orderId) => {
    const token = localStorage.getItem("token");
    try {
      const confirmCancel = window.confirm("Are you sure you want to cancel this order?");
      if (!confirmCancel) return;

      const res = await axios.put(
        `http://localhost:4000/api/order/cancel/${orderId}`,
        {},
        { headers: { token } }
      );

      alert("Order cancelled successfully");

      // update frontend state without refetch
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, status: "cancelled" } : o
        )
      );
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to cancel order");
    }
  };

  const requestReturn = async (orderId) => {
    const token = localStorage.getItem("token");
    try {
      const confirmReturn = window.confirm("Do you want to request a return for this order?");
      if (!confirmReturn) return;

      const res = await axios.put(
        `http://localhost:4000/api/order/request-return/${orderId}`,
        {},
        { headers: { token } }
      );

      alert("Return request submitted. Waiting for admin approval.");

      // update frontend state without refetch
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, status: "return_requested" } : o
        )
      );
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to request return");
    }
  };


  return (
    <div>
      <Header />
      <div className="order-main">
        <div className="order-page">
          <h1>Your Orders</h1>
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order._id} className="order-card">
                <h3>Order ID: {order._id}</h3>
                <p>
                  <strong>Status:</strong>{" "}
                  <span className={`status ${order.status}`}>
                    {order.status === "pending" && "Pending"}
                    {order.status === "comfirmed" && "Confirmed"}
                    {order.status === "shipping" && "Shipping"}
                    {order.status === "delivered" && "Delivered"}
                    {order.status === "cancelled" && "Cancelled"}
                    {order.status === "return_requested" && "Return Requested"}
                    {order.status === "returned" && "Returned"}
                    {order.status === "return_rejected" && "Return Rejected"}
                  </span>
                </p>
                <p><strong>Total Price:</strong> ₹{order.totalPrice}</p>
                <p><strong>Address:</strong> {order.address}</p>
                <p><strong>Ordered On:</strong> {new Date(order.createdAt).toLocaleString()}</p>

                <div className="items-list">
                  <h4>Items:</h4>
                  {order.items.map(({ productId, quantity }, i) => (
                    <div key={i} className="item">
                      <img
                        src={
                          productId && productId.image
                            ? `http://localhost:4000/${productId.image}`
                            : 'https://via.placeholder.com/50?text=No+Image'
                        }
                        alt={productId ? productId.name : 'Deleted Product'}
                      />
                      <div>
                        <p>{productId ? productId.name : 'Product deleted'}</p>
                        <p>Qty: {quantity}</p>
                        <p>Price: ₹{productId ? productId.price : 'N/A'}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {order.status !== "delivered" && order.status !== "cancelled" && (
                  <button className="cancel-btn" onClick={() => cancelOrder(order._id)}>
                    Cancel Order
                  </button>
                )}

                {/* ✅ Feedback Form (only if delivered) */}
                {order.status === "delivered" && (
                  <div className="feedback-form">
                    <h4>Leave Feedback</h4>
                    <textarea
                      placeholder="Write your feedback..."
                      value={feedback[order._id]?.message || ""}
                      onChange={(e) => handleFeedbackChange(order._id, "message", e.target.value)}
                    />

                    {/* ⭐ Replace dropdown with stars */}
                    <StarRating
                      value={feedback[order._id]?.rating || 0}
                      onChange={(rating) => handleFeedbackChange(order._id, "rating", rating)}
                    />
                    <button onClick={() => submitFeedback(order._id)}>Submit Feedback</button>
                  </div>
                )}

                {/* ✅ Return Request Button (only if delivered) */}
                {/* ✅ Return Request Button or Status */}
                {order.status === "delivered" && (
                  <button
                    className="return-btn"
                    onClick={() => requestReturn(order._id)}
                  >
                    Request Return
                  </button>
                )}

                <div className="routes-list">
                  <h4>Recommended Route:</h4>
                  {routes[order._id] && routes[order._id].length > 0 ? (
                    // ✅ Show only best (shortest) route
                    (() => {
                      const bestRoute = routes[order._id][0];
                      return (
                        <div
                          key={bestRoute._id}
                          style={{
                            padding: '8px 12px',
                            marginBottom: '6px',
                            borderRadius: '5px',
                            backgroundColor: '#27ae60', // green highlight
                            color: '#fff',
                            fontWeight: 'bold',
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginTop: '5px'
                          }}
                        >
                          <span>{bestRoute.from}</span>
                          <span>→ {bestRoute.route} →</span>
                          <span>{bestRoute.to}</span>
                          <span>({bestRoute.km} km)</span>
                        </div>
                      );
                    })()
                  ) : (
                    <p>No matching routes found.</p>
                  )}
                </div>








              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Orders;
