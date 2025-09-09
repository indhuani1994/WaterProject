import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { User, Edit3, Share2, Check, X, Mail, Phone, Calendar, Users } from 'lucide-react';
import "./ProfilePage.css"
import Header from '../../components/Header'

const MyProfile = () => {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  
const [formData, setFormData] = useState({
  name: '',
  email: '',
  contact: '',
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:4000/api/user/profile', {
        headers: { token }
      });
      setProfile(res.data.user);
      setFormData({
        name: res.data.user.name,
        email: res.data.user.email,
        contact: res.data.user.contact
      });
      setError('');
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      setError('Could not load profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

 const handleUpdate = async (e) => {
  e.preventDefault();
  const token = localStorage.getItem('token');

  if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
    setMessage("New passwords do not match!");
    setTimeout(() => setMessage(''), 3000);
    return;
  }

  try {
    const res = await axios.put(
      'http://localhost:4000/api/user/editprofile',
      {
        name: formData.name,
        email: formData.email,
        contact: formData.contact,
        oldPassword: formData.oldPassword || undefined,
        newPassword: formData.newPassword || undefined,
      },
      { headers: { token } }
    );
    setProfile(res.data.user);
    setMessage('Profile updated successfully!');
    setEditMode(false);
    setTimeout(() => setMessage(''), 3000);
  } catch (err) {
    console.error('Update failed:', err);
    setMessage('Failed to update profile. Try again.');
    setTimeout(() => setMessage(''), 3000);
  }
};

  const handleShareReferral = () => {
    const message = `Hey! 👋 Use my referral code: ${profile?.referral_code} to sign up and enjoy benefits!`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="water-bg">
          <div className="wave wave1"></div>
          <div className="wave wave2"></div>
          <div className="wave wave3"></div>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page">
        <div className="water-bg">
          <div className="wave wave1"></div>
          <div className="wave wave2"></div>
          <div className="wave wave3"></div>
        </div>
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <p className="error-text">{error}</p>
          <button onClick={fetchProfile} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <>
      <Header />
      <div className="profile-page">

        <div className="water-bg">
          <div className="wave wave1"></div>
          <div className="wave wave2"></div>
          <div className="wave wave3"></div>
          <div className="bubbles">
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
            <div className="bubble"></div>
          </div>
        </div>

        <div className="profile-container">
          <div className="profile-header">
            <div className="avatar-container">
              <div className="avatar">
                <User size={48} />
              </div>
            </div>
            <h1 className="profile-title">My Profile</h1>
            <p className="profile-subtitle">Manage your account information</p>
          </div>

          {message && (
            <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
              {message.includes('successfully') ? <Check size={20} /> : <X size={20} />}
              {message}
            </div>
          )}

          <div className="profile-content">
            {editMode ? (
              <form className="edit-form" onSubmit={handleUpdate}>
  <div className="form-group">
    <label htmlFor="name">Full Name</label>
    <input
      type="text"
      id="name"
      name="name"
      value={formData.name}
      onChange={handleChange}
      required
    />
  </div>

  <div className="form-group">
    <label htmlFor="email">Email Address</label>
    <input
      type="email"
      id="email"
      name="email"
      value={formData.email}
      onChange={handleChange}
      required
    />
  </div>

  <div className="form-group">
    <label htmlFor="contact">Contact Number</label>
    <input
      type="text"
      id="contact"
      name="contact"
      value={formData.contact}
      onChange={handleChange}
      required
    />
  </div>

  {/* Password Section */}
  <h3 style={{ marginTop: "20px", marginBottom: "10px", color: "#374151" }}>
    Change Password (optional)
  </h3>

  <div className="form-group">
    <label htmlFor="oldPassword">Current Password</label>
    <input
      type="password"
      id="oldPassword"
      name="oldPassword"
      value={formData.oldPassword}
      onChange={handleChange}
    />
  </div>

  <div className="form-group">
    <label htmlFor="newPassword">New Password</label>
    <input
      type="password"
      id="newPassword"
      name="newPassword"
      value={formData.newPassword}
      onChange={handleChange}
    />
  </div>

  <div className="form-group">
    <label htmlFor="confirmPassword">Confirm New Password</label>
    <input
      type="password"
      id="confirmPassword"
      name="confirmPassword"
      value={formData.confirmPassword}
      onChange={handleChange}
    />
  </div>

  <div className="form-actions">
    <button type="submit" className="save-btn">
      <Check size={20} />
      Save Changes
    </button>
    <button type="button" onClick={() => setEditMode(false)} className="cancel-btn">
      <X size={20} />
      Cancel
    </button>
  </div>
</form>

            ) : (
              <div className="profile-info">
                <div className="info-grid">
                  <div className="info-card">
                    <div className="info-icon">
                      <User size={24} />
                    </div>
                    <div className="info-content">
                      <label>Full Name</label>
                      <value>{profile.name}</value>
                    </div>
                  </div>

                  <div className="info-card">
                    <div className="info-icon">
                      <Mail size={24} />
                    </div>
                    <div className="info-content">
                      <label>Email Address</label>
                      <value>{profile.email}</value>
                    </div>
                  </div>

                  <div className="info-card">
                    <div className="info-icon">
                      <Phone size={24} />
                    </div>
                    <div className="info-content">
                      <label>Contact Number</label>
                      <value>{profile.contact}</value>
                    </div>
                  </div>

                  <div className="info-card">
                    <div className="info-icon">
                      <Users size={24} />
                    </div>
                    <div className="info-content">
                      <label>Role</label>
                      <value className="role-badge">{profile.role}</value>
                    </div>
                  </div>
                </div>

                <div className="referral-section">
                  <h3>Referral Program</h3>
                  <div className="referral-card">
                    <div className="referral-code">
                      <span className="code-label">Your Referral Code:</span>
                      <span className="code-value">{profile.referral_code}</span>
                    </div>
                    <button onClick={handleShareReferral} className="whatsapp-btn">
                      <Share2 size={20} />
                      Share on WhatsApp
                    </button>
                  </div>
                </div>

                <div className="profile-meta">
                  <div className="meta-item">
                    <Calendar size={16} />
                    <span>Joined {new Date(profile.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</span>
                  </div>
                </div>

                <div className="action-buttons">
                  <button onClick={() => setEditMode(true)} className="edit-btn-profile">
                    <Edit3 size={20} />
                    Edit Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default MyProfile;
