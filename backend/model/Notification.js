const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "order", required: true },
    type: {
      type: String,
      enum: ["order_comfirmed", "order_delivered","order_reminder"],
      required: true,
    },
    message: { type: String, required: true },
    read: { type: Boolean, default: false }, 
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
