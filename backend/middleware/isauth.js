const jwt = require('jsonwebtoken');
const User = require('../model/User');

const isauth = async (req, res, next) => {
  try {
    const token = req.headers.token;
    if (!token) {
      return res.status(403).json({ message: "Please login to access" });
    }

    // Decode JWT
    const decodedData = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user from DB
    const user = await User.findById(decodedData._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // ✅ Block inactive users
    if (!user.active) {
      return res.status(403).json({ message: "Your account is inactive. Please contact admin." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Please login to access" });
  }
};

module.exports = { isauth };
