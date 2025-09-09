import React, { useState } from 'react';
import '../auth/auth.css';
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import logo from "../../assets/logo5.png";

const Register = () => {
  const navigate = useNavigate();

  const [forminput, setforminput] = useState({
    name: "",
    email: "",
    password: "",
    contact: "",
    referral_code: ""
  });

  const handlechange = (e) => {
    setforminput({ ...forminput, [e.target.name]: e.target.value });
  };

  // ✅ Validation function
  const validateForm = () => {
    const { name, email, password, contact } = forminput;

    if (!name.trim()) {
      alert("Name is required");
      return false;
    }
    if (!/^[a-zA-Z\s]+$/.test(name)) {
      alert("Name can only contain letters and spaces");
      return false;
    }

    if (!email.trim()) {
      alert("Email is required");
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      alert("Please enter a valid email address");
      return false;
    }

    if (!password.trim()) {
      alert("Password is required");
      return false;
    }
    if (password.length < 6) {
      alert("Password must be at least 6 characters long");
      return false;
    }
    if (!/[0-9]/.test(password) || !/[a-zA-Z]/.test(password)) {
      alert("Password must contain at least 1 letter and 1 number");
      return false;
    }

    if (!contact.trim()) {
      alert("Contact number is required");
      return false;
    }
    if (!/^\d{10}$/.test(contact)) {
      alert("Contact must be exactly 10 digits");
      return false;
    }

    return true; // ✅ passed validation
  };

  const handlesubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return; // 🚨 stop if validation fails

    try {
      const res = await axios.post("http://localhost:4000/api/user/register", forminput);

      console.log("received token:", res.data.activationToken);

      localStorage.setItem('activationToken', res.data.activationToken);
      localStorage.setItem("useremail", forminput.email);

      alert("OTP will be sent to your email");

      setforminput({
        name: "",
        email: "",
        password: "",
        contact: "",
        referral_code: ""
      });

      navigate('/register/otp');
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        alert(error.response.data.message);
      } else {
        alert("Failed to register");
      }
    }
  };

  const handlelogin = () => {
    navigate('/login');
  };

  return (
    <div className='auth_main'>
      <div className='login_main'>
        <img src={logo} alt="" style={{ width: "120px", height: "auto", marginTop:"10px", marginLeft:"10px", borderRadius:"10px" }} />

        <div className='login_content'>
          <h1>Welcome Back!</h1>
          <p>To Keep connected With Us Please <br />
            Login with Your Personal Info</p>
          <button onClick={handlelogin}>Login</button>
        </div>
      </div>

      <div className='register_main'>
        <h1>Create Account</h1>
        <p>Use your Email For Registration</p>
        <div className='register_input'>
          <input type="text"
            placeholder='Name'
            name='name'
            value={forminput.name}
            onChange={handlechange} /><br />
          <input type="text"
            placeholder='Email'
            name='email'
            value={forminput.email}
            onChange={handlechange} /><br />
          <input type="password"
            placeholder='Password'
            name='password'
            value={forminput.password}
            onChange={handlechange} /><br />
          <input type="text"
            placeholder='Contact'
            name='contact'
            value={forminput.contact}
            onChange={handlechange} /><br />
          <input type="text"
            placeholder='Referral code (optional)'
            name='referral_code'
            value={forminput.referral_code}
            onChange={handlechange} />
        </div>

        <button onClick={handlesubmit}>Sign Up</button>
      </div>
    </div>
  );
};

export default Register;
