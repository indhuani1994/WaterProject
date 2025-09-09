import React, { useState, useEffect } from 'react';
import axios from 'axios';
import cartLogin from '../../assets/cart-login.webp';
import '../user/cart.css';
import Header from '../../components/Header';
import { useNavigate } from 'react-router-dom';
import emptyCart from '../../assets/empty-cart.png'

const Cart = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [discountDetails, setDiscountDetails] = useState(null); // store discount response
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);

    if (token) {
      fetchCart(token);
    } else {
      setLoading(false); // No need to load if not logged in
    }
  }, []);

  const fetchCart = async (token) => {
    try {
      const res = await axios.get('http://localhost:4000/api/cart', {
        headers: { token },
      });
      setCart(res.data.cart);
      setFetchError('');
    } catch (error) {
      console.error('Failed to load cart:', error.message);
      setFetchError('Failed to load cart. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, newQty) => {
    if (newQty < 1) return;
    const token = localStorage.getItem('token');
    try {
      const res = await axios.put(
        `http://localhost:4000/api/cart/update/${productId}`,
        { quantity: newQty },
        { headers: { token } }
      );
      setCart(res.data.cart);
      setDiscountDetails(null); // reset discount if cart changes
    } catch (error) {
      alert('Failed to update quantity');
      console.error(error.message);
    }
  };

  const removeCart = async (productId) => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.delete(
        `http://localhost:4000/api/cart/remove/${productId}`,
        { headers: { token } }
      );
      setCart(res.data.cart);
      setDiscountDetails(null); // reset discount if cart changes
    } catch (error) {
      alert('Failed to remove item');
      console.error(error.message);
    }
  };

  const handleApplyDiscount = async () => {
    const token = localStorage.getItem('token');
    try {
      setApplying(true);
      const res = await axios.put(
        'http://localhost:4000/api/cart/discount',
        {},
        { headers: { token } }
      );
      setDiscountDetails(res.data);
    } catch (error) {
      alert('Failed to apply discount');
      console.error(error.message);
    } finally {
      setApplying(false);
    }
  };

const handlePlaceOrder = (e) => {
  e.preventDefault();
  navigate('/placeorder', {
    state: {
      usePoints: !!discountDetails, // true if discount applied
    },
  });
};


  // -------------------- Render States --------------------

  if (!isLoggedIn) {
    return (
      <div className="cart-login-prompt">
        <Header />
        <div className="cart_main">
          <h1>MY CART</h1>
          <p>Please login to view your cart</p>
          <img src={cartLogin} alt="Login to view cart" />
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="cart-loading">
        <Header />
        <div className="cart_main">
          <h1>MY CART</h1>
          <p>Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="cart-error">
        <Header />
        <div className="cart_main">
          <h1>MY CART</h1>
          <p>{fetchError}</p>
        </div>
      </div>
    );
  }

  if (cart?.items?.length === 0) {
    return (
      <div className="cart-empty">
        <Header />
        <div className="cart_main">
          <h1>MY CART</h1>
          <div className='cart-empty-1'>
            <p>Your cart is empty</p>
            <img src={emptyCart} alt="empty cart" />
          </div>
        </div>
      </div>
    );
  }

  const totalAmount = cart.items.reduce(
    (total, item) => total + ((item.productId?.price || 0) * item.quantity),
    0
  );

  // -------------------- Normal cart view --------------------
  return (
    <div className="main">
      <Header />
      <div className="cart_main">
        <h1>MY CART</h1>
        <div className="cart_content_main">
          <div className="content_container">
            {cart.items.map((item, idx) => (
              <div key={item.productId?._id || idx} className="cart_content1">
                <div>
                  <img
                    src={
                      item.productId?.image
                        ? `http://localhost:4000/${item.productId.image}`
                        : "https://via.placeholder.com/80?text=No+Image"
                    }
                    alt={item.productId?.title || "Deleted product"}
                  />
                </div>
                <div className="cart_content2">
                  <h4>{item.productId?.title || "Product no longer available"}</h4>
                  <p>Price: ₹{item.productId?.price ?? "N/A"}</p>
                  <p>
                    Qty :
                    <button
                      disabled={!item.productId}
                      onClick={() =>
                        updateQuantity(item.productId._id, item.quantity - 1)
                      }
                    >
                      -
                    </button>
                    <span> {item.quantity}</span>
                    <button
                      disabled={!item.productId}
                      onClick={() =>
                        updateQuantity(item.productId._id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </p>
                  {item.productId && (
                    <button
                      className="removebtn"
                      onClick={() => removeCart(item.productId._id)}
                    >
                      REMOVE
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="price_main">
            <p>Price Details</p>
            <h3>Total Amount: ₹{totalAmount}</h3>

            {discountDetails ? (
              <div className="discount-box">
                <p>Discount Applied: ₹{discountDetails.discount}</p>
                <p>Final Amount: <b>₹{discountDetails.finalAmount}</b></p>
                <p>Your Points: {discountDetails.userPoints}</p>
              </div>
            ) : (
              <button onClick={handleApplyDiscount} disabled={applying}>
                {applying ? "Applying..." : "Apply Discount"}
              </button>
            )}

            <button onClick={handlePlaceOrder}>PLACE ORDER</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
