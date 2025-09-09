const Order = require('../model/Order');
const order = require('../model/Order');
const User = require('../model/User');
const Cart = require('../model/cart')


//create order 

exports.createorder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { address, usePoints, area } = req.body;

    const cart = await Cart.findOne({ user: userId }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Calculate total price
    const totalPrice = cart.items.reduce(
      (total, item) => total + item.productId.price * item.quantity,
      0
    );

    let discount = 0;
    let finalAmount = totalPrice;
    let pointsUsed = 0;

    if (usePoints && user.points > 0) {
      const maxPointsUsable = Math.floor(totalPrice * 10);
      const pointsToUse = Math.min(user.points, maxPointsUsable);
      
      discount = pointsToUse / 10;
      finalAmount = +(totalPrice - discount).toFixed(2);
      pointsUsed = pointsToUse;

      user.points -= pointsToUse;
      await user.save();
    }

    const newOrder = await Order.create({
      user: userId,
      items: cart.items.map(i => ({ productId: i.productId._id, quantity: i.quantity })),
      totalPrice: finalAmount,
      discount: discount.toString(), // Convert to string as per schema
      area, // Add area here
      address,
      status: 'pending'
      // You might want to add: pointsUsed: pointsUsed
    });

    // Clear cart
    cart.items = [];
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Order placed successfully",
      order: newOrder
    });

  } catch (error) {
    console.error("Order creation error:", error);
    return res.status(500).json({ message: error.message });
  }
};


// get login user orders
exports.getUserOrder = async (req, res) => {

  try {

    const order = await Order.find({ user: req.user._id }).populate('items.productId')
    return res.status(200).json({
      success: true,
      order
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message
    })
  }
}


// get all order

exports.getAllProduct = async (req, res) => {

  try {

    if (req.user.role !== 'admin') {
      return res.status(403).json({
        message: "unauthorized access"
      })
    }

    const order = await Order.find().populate('user').populate('items.productId')
    return res.status(200).json({
      success: true,
      order
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message
    })
  }
}


// update order statuse

exports.updateOrderStatus = async (req, res) => {

  try {

    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "unathorized access"
      })
    }

    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(403).json({
        message: "order not found"
      })
    }
    const { status } = req.body
    const validStatus = ['pending', 'comfirmed', 'shipping', 'delivered', 'cancelled', "return_requested",
      "returned",
      "return_rejected"]

    if (!validStatus.includes(status)) {
      return res.status(403).json({
        message: "invalid status value"
      })
    }

    order.status = status
    await order.save()

    return res.status(200).json({
      message: "order status updated", order
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message
    })
  }
}

// Get order statistics (group by product & category)
exports.getOrderGraph = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "unauthorized access" });
    }

    const stats = await Order.aggregate([
      { $unwind: "$items" }, // break each item in order
      {
        $lookup: {
          from: "products",
          localField: "items.productId",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $group: {
          _id: {
            title: "$product.title",
            category: "$product.category",
          },
          orderCount: { $sum: "$items.quantity" }, // total quantity ordered
        },
      },
      {
        $project: {
          _id: 0,
          title: "$_id.title",
          category: "$_id.category",
          orderCount: 1,
        },
      },
      { $sort: { orderCount: -1 } }, // highest ordered first
    ]);

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ✅ make sure path/name matches your file

exports.cancelOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "order not found" });
    }

    // check ownership
    if (order.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "unauthorized access" });
    }

    // only cancel if order is pending/confirmed/shipping
    if (!["pending", "comfirmed", "shipping"].includes(order.status)) {
      return res.status(400).json({ message: "order cannot be cancelled now" });
    }

    // mark cancelled
    order.status = "cancelled";
    await order.save();

    // update user cancel count
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }

    user.cancelCount = (user.cancelCount || 0) + 1;

    if (user.cancelCount > 3) {
      user.isFraud = true;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "order cancelled successfully",
      order,
      userStatus: {
        cancelCount: user.cancelCount,
        isFraud: user.isFraud
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};



// Get login user's orders (only addresses)
exports.getUserAddresses = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).select('address');
    const addresses = [...new Set(orders.map(o => o.address))]; // remove duplicates
    return res.status(200).json({
      success: true,
      addresses,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Mark an order as read
exports.markOrderAsRead = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // ✅ Only admin or owner can mark as read
    if (
      req.user.role !== "admin" &&
      order.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    order.isRead = true;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order marked as read",
      order,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.MarkAllRead = async (req, res) => {
  try {
    await Order.updateMany({}, { $set: { isRead: true } });
    res.json({ success: true, message: "All orders marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// User requests return
exports.requestReturn = async (req, res) => {
  try {
    const userId = req.user._id;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // only owner can request return
    if (order.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    // only delivered orders can be requested for return
    if (order.status !== "delivered") {
      return res.status(400).json({ message: "Only delivered orders can be requested for return" });
    }

    // mark as return requested
    order.status = "return_requested";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Return requested. Waiting for admin approval",
      order
    });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// Admin verifies & approves return
exports.verifyReturn = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // must be return requested
    if (order.status !== "return_requested") {
      return res.status(400).json({ message: "This order is not in return requested state" });
      
    }

   

    // mark as returned
    order.status = "returned";
    await order.save();

    // add 5 points to user
    const user = await User.findById(order.user);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.points = (user.points || 0) + 5;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Return verified and 5 points added",
      order,
      userPoints: user.points
    });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.rejectReturn = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status !== "return_requested") {
      return res.status(400).json({ message: "This order is not in return requested state" });
    }

    order.status = "return_rejected";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Return request rejected",
      order
    });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};




