const Feedback = require("../model/Feedback.js");

// ✅ Create feedback
exports.createFeedback = async (req, res) => {
  try {
    const { message, rating, orderId } = req.body;

    if (!message || !rating || !orderId) {
      return res.status(400).json({ message: "Message, rating, and orderId are required" });
    }

    const feedback = await Feedback.create({
      user: req.user._id,
      order: orderId,
      message,
      rating,
    });

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// ✅ Get all feedback (admin only)
exports.getAllFeedback = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const feedbacks = await Feedback.find().populate("user", "name email");
    res.status(200).json({ success: true, feedbacks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get feedback of logged-in user
exports.getMyFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ user: req.user._id });
    res.status(200).json({ success: true, feedbacks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
