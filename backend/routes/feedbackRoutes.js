const express = require("express");
const router = express.Router();
const feedbackController = require("../controller/feedbackController");
const {isauth} = require('../middleware/isauth')

// Create feedback
router.post("/", isauth, feedbackController.createFeedback);

// Get logged-in user's feedback
router.get("/my", isauth, feedbackController.getMyFeedback);

// Get all feedback (admin only)
router.get("/", isauth, feedbackController.getAllFeedback);

module.exports = router;
