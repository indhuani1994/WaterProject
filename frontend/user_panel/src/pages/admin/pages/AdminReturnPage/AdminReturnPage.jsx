import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AdminOrderPage.css"; 

const AdminReturnPage = () => {
  const [returnOrders, setReturnOrders] = useState([]);

  useEffect(() => {
    fetchReturnRequests();
  }, []);

  // ✅ Fetch only return requested orders
  const fetchReturnRequests = async () => {
    const token = localStorage.getItem("token");
 
    
    try {
      const res = await axios.get("http://localhost:4000/api/admin/order", {
        headers: { token },
      });

      // filter only return_requested
      const returnRequests = (res.data.order || []).filter(
        (o) => o.status === "return_requested"
      );

      // sort by date (newest first)
      const sorted = returnRequests.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setReturnOrders(sorted);
    } catch (err) {
      console.error("Failed to fetch return requests:", err.message);
    }
  };

  // ✅ Approve or Reject return
 const handleReturnDecision = async (orderId, decision) => {
  const token = localStorage.getItem("token");
  try {
    let url = "";
    if (decision === "returned") {
      url = `http://localhost:4000/api/admin/order/verify-return/${orderId}`;
    } else if (decision === "return_rejected") {
      url = `http://localhost:4000/api/orders/${orderId}/reject-return`;
    }

    const res = await axios.put(url, {}, { headers: { token } });
    alert(res.data.message);
    fetchReturnRequests();
  } catch (err) {
    console.error("Error updating return status:", err.message);
    alert("Failed to update return status");
  }
};

  return (
    <div className="admin-order-page">
      <h1 className="title">Return Requests Management</h1>
      <div className="order-table-container fade-in">
        <table className="order-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Order ID</th>
              <th>User</th>
              <th>Total Price</th>
              <th>Items</th>
              <th>Status</th>
              <th>Action</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {returnOrders.length > 0 ? (
              returnOrders.map((order, index) => (
                <tr key={order._id} className="slide-up">
                  <td>{index + 1}</td>
                  <td>{order._id}</td>
                  <td>{order.user?.name || "N/A"}</td>
                  <td>${order.totalPrice}</td>
                  <td>
                    {order.items.map((item, i) => (
                      <span key={i}>
                        {item.quantity}x {item.productId?.name || "Product"}
                        <br />
                      </span>
                    ))}
                  </td>
                  <td className={`status ${order.status}`}>
                    {order.status === "return_requested" && "Return Requested"}
                  </td>
                  <td>
                    <button
                      className="approve-btn"
                      onClick={() =>
                        handleReturnDecision(order._id, "returned")
                      }
                    >
                      ✅ Approve
                    </button>
                    <button
                      className="reject-btn"
                      onClick={() =>
                        handleReturnDecision(order._id, "return_rejected")
                      }
                    >
                      ❌ Reject
                    </button>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8">No return requests found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminReturnPage;
