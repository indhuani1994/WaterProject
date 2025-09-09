import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './placeorder.css';
import { useNavigate } from 'react-router-dom';
import { MapPin, Phone, User, Home, CreditCard, Truck, Shield, CheckCircle } from 'lucide-react';
import Header from '../../components/Header';
import { useLocation } from "react-router-dom";

const PlaceOrder = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const usePoints = location.state?.usePoints || false;
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [selectedAddress, setSelectedAddress] = useState("");
  const [area, setArea] = useState('');
  const [areas, setAreas] = useState([]);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false); // Add this state

  const parseAddress = (addrString) => {
    if (!addrString) return { name: '', mobile: '', pincode: '', address: '' };
    
    const parts = addrString.split(",").map(p => p.trim());
    return {
      name: parts[0] || "",
      mobile: parts[1] || "",
      pincode: parts[2] || "",
      address: parts.slice(3).join(", ") || ""
    };
  };

  // Fetch saved addresses on mount
    // Fetch saved addresses on mount
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get("http://localhost:4000/api/user/addresses", {
          headers: { token }
        });

        console.log("Address API response:", res.data); // Debug log
        
        if (res.data && res.data.addresses && res.data.addresses.length > 0) {
          setAddresses(res.data.addresses);
          setShowAddressDropdown(true); // Show dropdown when addresses are available
          
          // Set the first address as selected by default
          setSelectedAddress(res.data.addresses[0]);
          
          // Parse and populate the fields
          const parsed = parseAddress(res.data.addresses[0]);
          setName(parsed.name);
          setMobile(parsed.mobile);
          setPincode(parsed.pincode);
          setAddress(parsed.address);
        } else {
          console.log("No addresses found or empty array");
          setShowAddressDropdown(false);
        }
      } catch (err) {
        console.error("Failed to fetch addresses:", err);
        setShowAddressDropdown(false);
      }
    };

    fetchAddresses();
  }, []);


  // Fetch available areas
  useEffect(() => {
    const fetchAreas = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:4000/api/map/areas', {
          headers: { token }
        });
        if (res.data.success) {
          setAreas(res.data.areas);
        }
      } catch (err) {
        console.error('Failed to fetch areas:', err);
      }
    };
    fetchAreas();
  }, []);

  const handleAddressSelect = (addr) => {
    setSelectedAddress(addr);
    
    if (!addr) {
      // Clear fields if no address is selected
      setName('');
      setMobile('');
      setPincode('');
      setAddress('');
      return;
    }
    
    const parsed = parseAddress(addr);
    setName(parsed.name);
    setMobile(parsed.mobile);
    setPincode(parsed.pincode);
    setAddress(parsed.address);
  };

  const handlePlaceOrder = async () => {
    if (!name || !mobile || !pincode || !address || !paymentMethod || !area) {
      alert('Please fill all fields including delivery area');
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const cartRes = await axios.get('http://localhost:4000/api/cart', {
        headers: { token }
      });

      const cart = cartRes.data.cart;

      const items = cart.items
        .filter(item => item.productId)
        .map(item => ({
          productId: item.productId._id,
          quantity: item.quantity
        }));

      if (items.length === 0) {
        alert("Some products in your cart are no longer available.");
        return;
      }

      const totalPrice = cart.items.reduce(
        (total, item) => total + item.productId.price * item.quantity,
        0
      );

      const fulladdress = `${name}, ${mobile}, ${pincode}, ${address}`;

      const orderData = { items, totalPrice, address: fulladdress, area, usePoints };

      await axios.post('http://localhost:4000/api/order/create', orderData, { headers: { token } });

      await axios.delete('http://localhost:4000/api/cart/clear', { headers: { token } });

      navigate('/ordersSuccess');
    } catch (err) {
      console.error('Failed to place order:', err);
      alert('Failed to place order');
    }
  };

  return (
    <>
      <Header />
      <div className="placeorder_main">
        {/* Header Section */}
        <div className="header_section">
          <div className="header_icon">
            <CheckCircle className="order_icon" />
          </div>
          <h2>Complete Your Order</h2>
          <p className="header_subtitle">We're almost there! Just a few more details to get your water delivered.</p>
        </div>

          {/* Delivery Information Form */}
        <div className="form_section">
          <div className="section_header">
            <Home className="section_icon" />
            <h3>Delivery Information</h3>
          </div>

           {/* Address dropdown - Fixed conditional rendering */}
          {showAddressDropdown && addresses.length > 0 ? (
            <div className="input_group">
              <label htmlFor="address-select" className="input_label">
                Select Saved Address
              </label>
              <select
                id="address-select"
                className="form_input"
                onChange={(e) => handleAddressSelect(e.target.value)}
                value={selectedAddress}
              >
                <option value="">-- Select Saved Address --</option>
                {addresses.map((addr, idx) => (
                  <option key={idx} value={addr}>{addr}</option>
                ))}
              </select>
            </div>
          ) : (
            <div className="no-addresses-message">
              <p>No saved addresses found. Please fill in your delivery information.</p>
            </div>
          )}

          <div className="input_group">
            <div className="input_wrapper">
              <User className="input_icon" />
              <input
                placeholder="Full Name"
                value={name}
                onChange={e => setName(e.target.value)}
                className="form_input"
              />
            </div>
          </div>

          <div className="input_group">
            <div className="input_wrapper">
              <Phone className="input_icon" />
              <input
                placeholder="Mobile Number"
                value={mobile}
                onChange={e => setMobile(e.target.value)}
                className="form_input"
                type="tel"
              />
            </div>
          </div>
          
          {/* Area selection dropdown */}
          <div className="input_group">
            <div className="input_wrapper">
              <MapPin className="input_icon" />
              <select
                className="form_input"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                required
              >
                <option value="">-- Select Delivery Area --</option>
                {areas.map((a, idx) => (
                  <option key={idx} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="input_group">
            <div className="input_wrapper">
              <MapPin className="input_icon" />
              <input
                placeholder="Pincode"
                value={pincode}
                onChange={e => setPincode(e.target.value)}
                className="form_input"
                type="number"
              />
            </div>
          </div>

          <div className="input_group">
            <div className="input_wrapper textarea_wrapper">
              <Home className="input_icon textarea_icon" />
              <textarea
                placeholder="Complete Address (House/Flat No., Street, Landmark)"
                rows={4}
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="form_textarea"
              />
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="delivery_info">
          <div className="info_card">
            <Truck className="info_icon" />
            <div className="info_content">
              <h4>Free Delivery</h4>
              <p>No delivery charges on all orders</p>
            </div>
          </div>
          <div className="info_card">
            <Shield className="info_icon" />
            <div className="info_content">
              <h4>Secure Payment</h4>
              <p>Cash on Delivery available</p>
            </div>
          </div>
        </div>

        {/* Place Order Button */}
        <button className="placeorder_btn" onClick={handlePlaceOrder}>
          <CreditCard className="btn_icon" />
          <span>Place Order</span>
        </button>
      </div>
    </>
  );
};

export default PlaceOrder;