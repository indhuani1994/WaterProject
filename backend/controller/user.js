
const bcrypt = require('bcrypt');

const smail = require('../middleware/sendmail')


const jwt = require('jsonwebtoken');
const User = require("../model/User");
const generateReferralCode = require('../utils/generateReferral');

exports.registeruser = async (req, res) => {
    try {
        const { name, email, password, contact, role, referral_code } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User email already exists" });
        }

        const hashpassword = await bcrypt.hash(password, 10);

        // Generate a unique referral code for the new user
        const newReferralCode = generateReferralCode(8);

        // Store user data in token temporarily (not saved in DB yet)
        const tempUser = { name, email, password: hashpassword, contact, role, referral_code: newReferralCode, points: 150, usedReferralCode: referral_code };

        const otp = Math.floor(Math.random() * 1000000);

        const activationToken = jwt.sign({ user: tempUser, otp }, process.env.ACTIVATION_SECRET, { expiresIn: "50m" });

        // send OTP email
        await smail(email, "Welcome to Hydroserve", `Please verify your account. Your OTP is ${otp}`);

        res.status(200).json({ message: "OTP sent to your email", activationToken });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



exports.verifyuser = async (req, res) => {
    try {
        const { otp, activationToken } = req.body;

        const verified = jwt.verify(activationToken, process.env.ACTIVATION_SECRET);
        if (!verified) return res.status(400).json({ message: "OTP expired" });
        if (verified.otp !== parseInt(otp)) return res.status(400).json({ message: "Wrong OTP" });

        const userData = verified.user;

        // If referral code was used, give bonus to referrer
        if (userData.usedReferralCode) {
            const referrer = await User.findOne({ referral_code: userData.usedReferralCode });
            if (referrer) {
                referrer.points += 150;
                await referrer.save();
            }
        }

        // Save the new user in DB
        const newUser = await User.create({
            name: userData.name,
            email: userData.email,
            password: userData.password,
            contact: userData.contact,
            role: userData.role,
            referral_code: userData.referral_code,
            points: userData.points
        });

        res.status(200).json({ success: true, message: "User successfully registered", newUser });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};



exports.loginuser = async(req,res) => {
    try {
        const {email,password} = req.body

        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success : false,
                message:"invalid email"
            })
        }

        // ✅ Check if user is active
        if (!user.active) {
            return res.status(403).json({
                success: false,
                message: "Your account is not active. Please contact admin."
            });
        }

        const matchpassword = await bcrypt.compare(password,user.password)
        if(!matchpassword){
            return res.status(400).json({
                success : false,
                message:"invalid password"
            })
        }

        const token = jwt.sign({_id : user.id},process.env.JWT_SECRET, {expiresIn: "15d"})
        const { password: userpassword, ...userdetail} = user.toObject()

        return res.status(200).json({
            success: true,
            message:"welcome " + user.name,
            token,
            userdetail,
        })
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        })
    }
}


exports.toggleUserActive = async (req, res) => {
  try {
    const { userId, active } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { active },
      { new: false }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: `User ${user.name} is now ${active ? "active" : "inactive"}`,
      user
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// getAllUser

exports.getAllUsers = async(req,res) => {

    try {
        
        const users = await User.find().select('-password')

        return res.status(200).json({
            success: true,
            users
        })
    } catch (error) {

        return res.status(500).json({
            success:false,
            message:error.message
        })
        
    }
}


 // user profile

 exports.myprofile = async(req,res) => {
    try {
        const user = await User.findById(req.user._id).select('-password')
        return res.status(200).json({
            user,
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message,
        })
    }
}


exports.changeAdminPassword = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ message: "Password is required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const updatedAdmin = await User.findOneAndUpdate(
      { email: "admin@hydroserve.com" }, // default admin
      { password: hashedPassword },
      { new: true }
    ).select("-password");

    if (!updatedAdmin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.status(200).json({ 
      success: true, 
      message: "Admin password updated successfully", 
      admin: updatedAdmin 
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// edit profile

exports.editProfile = async (req, res) => {
  try {
    const { name, contact, email, oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Update fields
    if (name) user.name = name;
    if (contact) user.contact = contact;
    if (email) user.email = email;

    // ✅ Handle password change if requested
    if (oldPassword && newPassword) {
      const match = await bcrypt.compare(oldPassword, user.password);
      if (!match) {
        return res.status(400).json({ message: "Old password incorrect" });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


