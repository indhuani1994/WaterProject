const Notification = require("../model/Notification");
const Order = require("../model/Order");
const Product = require("../model/Product")


exports.updateOrderStatus = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "unauthorized access" });
    }

    const order = await Order.findById(req.params.id)
      .populate("items.productId", "title category stock"); // include stock

    if (!order) {
      return res.status(404).json({ message: "order not found" });
    }

    const { status } = req.body;
    const validStatus = ["pending", "comfirmed", "shipping", "delivered", "cancelled"];
    if (!validStatus.includes(status)) {
      return res.status(400).json({ message: "invalid status value" });
    }

    order.status = status;
    await order.save();

    // 🔔 Create notification for confirmed or delivered
    if (status === "comfirmed" || status === "delivered") {
      const type = status === "comfirmed" ? "order_comfirmed" : "order_delivered";
      const message =
        status === "comfirmed"
          ? "Your order has been confirmed!"
          : "Your order has been delivered!";

      for (let item of order.items) {
        await Notification.create({
          user: order.user,
          order: order._id,
          type,
          message: `${message} Product: ${item.productId.title}, Category: ${item.productId.category}`,
        });
      }
    }

    // 🔻 Decrease product stock only when order is delivered
    let affectedProducts = 0;
    if (status === "delivered") {
      for (let item of order.items) {
        await Product.findByIdAndUpdate(item.productId._id, {
          $inc: { stock: -item.quantity },
        });
        affectedProducts++;
      }
    }

    return res.status(200).json({
      message: "order status updated",
      order,
      affectedProducts,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// Get logged-in user's notifications
exports.getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("order");

    return res.status(200).json({
      success: true,
      notifications,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: "notification not found" });
    }

    if (notification.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "unauthorized access" });
    }

    notification.read = true;
    await notification.save();

    return res.status(200).json({ success: true, notification });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

