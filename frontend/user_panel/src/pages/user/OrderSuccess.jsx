import React, { useEffect, useState } from 'react';
import { CheckCircle, Home,Download  } from "lucide-react";
import { useNavigate } from "react-router-dom";
import '../../pages/user/OrderSuccess.css';
import axios from 'axios';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; 
import Header from "../../components/Header"

const OrderSuccess = () => {
  const [show, setShow] = useState(false);
  const [order, setOrder] = useState(null);
  const [fadeIn, setFadeIn] = useState(false);

  const navigate= useNavigate()

  useEffect(() => {
    setShow(true);
    fetchOrder();
    setTimeout(() => setFadeIn(true), 100);
  }, []);

  const fetchOrder = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get('http://localhost:4000/api/user/order', {
        headers: { token },
      });

      // If API returns array of orders, show the latest
      const latestOrder = res.data.order?.at(-1);
      console.log(latestOrder);

      setOrder(latestOrder);

    } catch (error) {
      alert(error.message);
    }
  };

    // ✅ Generate PDF
const downloadPDF = () => {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Order Summary", 20, 20);

  if (order) {
    doc.setFontSize(12);
    doc.text(`Order ID: ${order._id}`, 20, 35);
    doc.text(`Shipping Address: ${order.address}`, 20, 45);
    doc.text(`Status: ${order.status}`, 20, 55);
    doc.text(`Estimated Delivery: ${order.deliveryDate || "1-2 Business Days"}`, 20, 65);

    const tableColumn = ["Product", "Quantity"];
    const tableRows = [];

    order.items.forEach((item) => {
      tableRows.push([
        item.productId?.title || "Unknown",
        item.quantity,
      ]);
    });

    // ✅ Use autoTable function
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 75,
    });

    doc.text(`Total Price: ₹${order.totalPrice?.toFixed(2)}`, 20, doc.lastAutoTable.finalY + 10);
  }

  doc.save("order-summary.pdf");
};





  if (!order) {
    return (
      <div className="order-success-container fade-in">
        <div className="order-header">
          <div className="order-icon">
            <CheckCircle size={40} strokeWidth={2.5} />
          </div>
          <h1>No Order Found</h1>
          <p>Please place an order first.</p>
        </div>
        <button className="order-btn" onClick={() => navigate("/")}>
          <Home size={20} /> Back to Home
        </button>
      </div>
    );
  }

  return (
    <>
    <Header />
    <div className={`order-success-container ${fadeIn ? "fade-in" : ""}`}>
      {/* Header */}
      <div className="order-header">
        <div className="order-icon">
          <CheckCircle size={40} strokeWidth={2.5} />
        </div>
        <h1>Order Confirmed!</h1>
        <p>Thank you for your purchase. We’re processing your order now.</p>
      </div>

      {/* Order Details */}
      <div className="order-details">
        <h2>Order Summary</h2>
        <p>
          <span>Order ID:</span> <strong>{order._id}</strong>
        </p>
        <p>
          <span>Products:</span>{" "}
          <strong>
            {order.items.map((item, index) => (
              <span key={index}>
                {item.productId?.title} (x{item.quantity})
                {index < order.items.length - 1 ? ", " : ""}
              </span>
            ))}
          </strong>
        </p>
         <p>
          <span>discount:</span> <strong>₹{order.discount}</strong>
        </p>
        <p>
          <span>Total Price:</span> <strong>₹{order.totalPrice?.toFixed(2)}</strong>
        </p>
       
        <p><span>Shipping Address:</span> <strong>{order.address} </strong></p>
        <p>
          <span>Status:</span>{" "}
          <span className={`status ${order.status.toLowerCase()}`}>
            {order.status}
          </span>
        </p>
        <p>
          <span>Estimated Delivery:</span>{" "}
          <strong>{order.deliveryDate || "3-5 Business Days"}</strong>
        </p>
      </div>

      {/* Button */}
      <div className="order-actions">
        <button className="order-btn" onClick={() => navigate("/")}>
          <Home size={20} /> Back to Home
        </button>

        <button
          className="order-btn secondary"
          onClick={() => (window.location.href = "/orders")}
        >
          View My Orders
        </button>
          <button className="order-btn" onClick={downloadPDF}>
          <Download size={20} /> Download Invoice
        </button>
      </div>
    </div>
    </>
  );
};
export default OrderSuccess;
