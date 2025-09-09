import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './home.css';
import Header from '../../components/Header'

const Home = () => {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:4000/api/product/all-products')
      .then(res => {
        setProducts(res.data.product);
      })
      .catch(err => {
        console.error("Error fetching products", err);
      });
  }, []);

  const handleProductClick = (id) => {
    navigate(`/product/${id}`);
  };

  return (
    <div className="home-container">
      <Header />
      
      <div className="home-page">
        {/* Enhanced Hero Banner */}
        <div className="hero-banner">
          <div className="hero-content">
            <div className="hero-badge">🚚 Free Delivery Available</div>
            <h1 className="hero-title">Premium Water Delivery</h1>
            <p className="hero-subtitle">Pure, fresh water delivered straight to your doorstep</p>
            <div className="hero-features">
              <div className="feature-item">
                <span className="feature-icon">💧</span>
                <span>100% Pure</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">⚡</span>
                <span>Fast Delivery</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🏆</span>
                <span>Best Quality</span>
              </div>
            </div>
          </div>
          <div className="hero-decoration">
            <div className="water-drop drop-1"></div>
            <div className="water-drop drop-2"></div>
            <div className="water-drop drop-3"></div>
          </div>
        </div>

        {/* Section Header */}
        <div className="section-header">
          <h2 className="section-title">Our Premium Products</h2>
          <p className="section-subtitle">Choose from our wide range of pure water products</p>
        </div>

        {/* Enhanced Product Grid */}
        <div className="product-grid-container">
          <div className="product-grid">
            {products.map(product => (
              <div className="product-card" key={product._id}>
                <div className="product-img-container" onClick={() => handleProductClick(product._id)}>
                  <div className="product-img">
                    <img src={`http://localhost:4000/${product.image}`} alt={product.title} />
                  </div>
                  <div className="product-overlay">
                    <span className="quick-view">Quick View</span>
                  </div>
                </div>
                <div className="product-info">
                  <h3 className="product-title">{product.title}</h3>
                  <div className="product-price-container">
                    <span className="price-currency">₹</span>
                    <span className="price-amount">{product.price}</span>
                  </div>
                  <button 
                    className="product-btn"
                    onClick={() => handleProductClick(product._id)}
                  >
                    <span>View Details</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;