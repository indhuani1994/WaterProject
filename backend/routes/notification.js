const express = require("express");
const router = express.Router();

const {isauth} = require('../middleware/isauth');
const { updateOrderStatus, getUserNotifications, markNotificationRead } = require("../controller/notification");


router.put("/orders/:id/status", isauth, updateOrderStatus);
router.get("/get/notification", isauth, getUserNotifications);
router.put("/read/notification/:id", isauth, markNotificationRead);




module.exports = router;
