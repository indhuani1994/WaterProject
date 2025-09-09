import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  InputBase,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Badge,
  Button,
  Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AccountCircle from '@mui/icons-material/AccountCircle';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import logo from "../assets/logo5.png"

const Header = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [anchorElProfile, setAnchorElProfile] = useState(null);
  const [anchorElMore, setAnchorElMore] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [points, setPoints] = useState(0);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
  const token = localStorage.getItem('token');
  setIsLoggedIn(!!token);

  if (token) {
    axios.get("http://localhost:4000/api/user/profile",{
        headers: { token }
    }).then(res => {
      // assuming API response looks like { name, email, points, ... }
   setPoints(res.data.user?.points || 0);
    })
    .catch(err => console.error("Failed to fetch profile", err));
  }
}, [location]);

  const handleProfileMenuOpen = (event) => {
    setAnchorElProfile(event.currentTarget);
  };

  const handleMoreMenuOpen = (event) => {
    setAnchorElMore(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorElProfile(null);
    setAnchorElMore(null);
  };

  const handleMenuOrder = () => {
    handleMenuClose();
    navigate('/orders');
  };
  const handleMenuProfile = () => {
    handleMenuClose();
    navigate('/myprofile');
  };

  const handleLogin = () => {
    navigate('/login');
    handleMenuClose();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    handleMenuClose();
    navigate('/login');
  };

  const handleCart = () => {
    navigate('/cart');
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      if (searchText.trim() !== '') {
        navigate(`/search?query=${encodeURIComponent(searchText.trim())}`);
      }
    }
  };

  return (
    <AppBar 
      position="static" 
      sx={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #06b6d4 100%)',
        boxShadow: '0 4px 20px rgba(59, 130, 246, 0.3)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      <Toolbar sx={{ minHeight: '70px !important', px: { xs: 2, md: 4 } }}>
        {/* Logo Section */}
       <img 
  src={logo} 
  alt="Logo" 
  style={{ width: "120px", height: "auto" , borderRadius:"10px"}} 
  onClick={()=>navigate("/")}
/>

        <Box sx={{ flexGrow: 1 }} />

        {/* Enhanced Search Bar */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            padding: '8px 16px',
            borderRadius: '25px',
            width: { xs: '200px', sm: '300px', md: '400px' },
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.15)',
              transform: 'translateY(-1px)',
            },
            '&:focus-within': {
              boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.3)',
              transform: 'translateY(-1px)',
            }
          }}
        >
          <SearchIcon
            sx={{ 
              color: '#64748b', 
              cursor: 'pointer',
              transition: 'color 0.2s ease',
              '&:hover': {
                color: '#3b82f6'
              }
            }}
            onClick={handleSearch}
          />
          <InputBase
            placeholder="Search for water products..."
            sx={{ 
              ml: 1, 
              flex: 1,
              '& input': {
                fontSize: '14px',
                fontWeight: 500,
                color: '#1f2937',
                '&::placeholder': {
                  color: '#9ca3af',
                  opacity: 1
                }
              }
            }}
            inputProps={{ 'aria-label': 'search' }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={handleSearch}
          />
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 5 ,justifyContent: 'center' }}>
           {isLoggedIn && (
            <Chip 
              icon={
                <MonetizationOnIcon 
                  sx={{ 
                    color: "#fbbf24",
                    fontSize: "20px !important",
                    filter: "drop-shadow(0 2px 4px rgba(251, 191, 36, 0.3))",
                    animation: "coinSpin 3s ease-in-out infinite"
                  }} 
                />
              } 
              label={`${points} pts`} 
              sx={{
                fontWeight: 700,
                fontSize: "14px",
                background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)",
                color: "#ffffff",
                border: "2px solid #fbbf24",
                borderRadius: "20px",
                px: 2,
                py: 0.5,
                boxShadow: "0 4px 20px rgba(251, 191, 36, 0.4)",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                cursor: "pointer",
                position: "relative",
                overflow: "hidden",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: "-100%",
                  width: "100%",
                  height: "100%",
                  background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
                  transition: "left 0.6s",
                },
                "&:hover": {
                  transform: "translateY(-3px) scale(1.05)",
                  boxShadow: "0 8px 30px rgba(251, 191, 36, 0.6)",
                  background: "linear-gradient(135deg, #fcd34d 0%, #fbbf24 50%, #f59e0b 100%)",
                  borderColor: "#fcd34d",
                  "&::before": {
                    left: "100%",
                  }
                },
                "&:active": {
                  transform: "translateY(-1px) scale(1.02)",
                },
                "& .MuiChip-icon": { 
                  color: "#ffffff",
                  marginLeft: "4px",
                },
                "& .MuiChip-label": {
                  color: "#ffffff",
                  textShadow: "0 1px 2px rgba(0,0,0,0.2)",
                  fontFamily: "'Roboto', sans-serif",
                  letterSpacing: "0.5px"
                },
                "@keyframes coinSpin": {
                  "0%, 100%": { transform: "rotateY(0deg)" },
                  "50%": { transform: "rotateY(180deg)" }
                }
              }}
            />
          )}

          {/* Cart Button */}
          <IconButton 
            size="large" 
            color="inherit" 
            onClick={handleCart}
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '12px',
              transition: 'all 0.3s ease',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.2)',
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              }
            }}
          >
            <Badge 
              badgeContent={4} 
              sx={{
                '& .MuiBadge-badge': {
                  background: 'linear-gradient(45deg, #ef4444, #dc2626)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '11px',
                  boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)'
                }
              }}
            >
              <ShoppingCartIcon sx={{ fontSize: '24px' }} />
            </Badge>
          </IconButton>
          
          {/* Enhanced Golden Points Display */}
         
          {/* Notifications Button */}
          <IconButton
            size="large"
            color="inherit"
            onClick={() => navigate("/notification")}
            sx={{
              background: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: "12px",
              transition: "all 0.3s ease",
              "&:hover": {
                background: "rgba(255, 255, 255, 0.2)",
                transform: "translateY(-2px)",
                boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
              },
            }}
          >
            <Badge badgeContent={3} color="error">
              <NotificationsIcon sx={{ fontSize: "24px" }} />
            </Badge>
          </IconButton>

          {/* Profile/Login Button */}
          {isLoggedIn ? (
            <IconButton
              size="large"
              edge="end"
              color="inherit"
              onClick={handleProfileMenuOpen}
              sx={{
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.2)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                }
              }}
            >
              <Avatar 
                alt="User Avatar" 
                src="/static/images/avatar/1.jpg"
                sx={{
                  width: 32,
                  height: 32,
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
                }}
              />
            </IconButton>
          ) : (
            <Button
              color="inherit"
              onClick={handleLogin}
              startIcon={<AccountCircle />}
              sx={{
                background: 'rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '12px',
                px: 2,
                py: 1,
                fontWeight: 600,
                fontSize: '14px',
                textTransform: 'none',
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.25)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                }
              }}
            >
              Login
            </Button>
          )}

          {/* More Menu Button */}
          <IconButton
            size="large"
            edge="end"
            color="inherit"
            onClick={handleMoreMenuOpen}
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '12px',
              transition: 'all 0.3s ease',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.2)',
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              }
            }}
          >
            <MoreVertIcon />
          </IconButton>
        </Box>
      </Toolbar>

      {/* Enhanced Profile Menu */}
      <Menu
        anchorEl={anchorElProfile}
        open={Boolean(anchorElProfile)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiPaper-root': {
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            mt: 1,
            minWidth: '180px',
          },
          '& .MuiMenuItem-root': {
            borderRadius: '8px',
            margin: '4px 8px',
            fontWeight: 500,
            transition: 'all 0.2s ease',
            '&:hover': {
              background: 'rgba(59, 130, 246, 0.1)',
              color: '#3b82f6',
            }
          }
        }}
      >

        <MenuItem onClick={handleMenuProfile}>My Profile</MenuItem>
        <MenuItem onClick={handleMenuOrder}>Orders</MenuItem>
        <MenuItem 
          onClick={handleLogout}
          sx={{
            color: '#ef4444 !important',
            '&:hover': {
              background: 'rgba(239, 68, 68, 0.1) !important',
            }
          }}
        >
          Logout
        </MenuItem>
      </Menu>
      
      

      {/* Enhanced More Menu */}
      <Menu
        anchorEl={anchorElMore}
        open={Boolean(anchorElMore)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiPaper-root': {
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            mt: 1,
            minWidth: '160px',
          },
          '& .MuiMenuItem-root': {
            borderRadius: '8px',
            margin: '4px 8px',
            fontWeight: 500,
            transition: 'all 0.2s ease',
            '&:hover': {
              background: 'rgba(59, 130, 246, 0.1)',
              color: '#3b82f6',
            }
          }
        }}
      >
        <MenuItem onClick={handleMenuClose}>Settings</MenuItem>
        <MenuItem onClick={handleMenuClose}>Help</MenuItem>
      </Menu>
    </AppBar>
  );
};

export default Header;