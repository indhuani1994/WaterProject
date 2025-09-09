const cron = require("node-cron");
const mongoose = require("mongoose");
const Order = require("../model/Order");
const Notification = require("../model/Notification");

cron.schedule("* * * * *", async () => {
  console.log("🔔 Starting reminder job...");

  try {
    // ✅ Sort first to get latest order correctly
    const orders = await Order.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$user",
          lastOrderDate: { $first: "$createdAt" },
          lastOrderId: { $first: "$_id" },
          orderCount: { $sum: 1 },
        },
      },
    ]);

    console.log("📦 Orders grouped by user:", orders);

    const today = new Date();

    for (let userOrder of orders) {
      console.log(`\n👤 Checking user: ${userOrder._id}`);

      const lastOrderDate = new Date(userOrder.lastOrderDate);
      const diffDays = Math.floor(
        (today - lastOrderDate) / (1000 * 60 * 60 * 24)
      );

      console.log(
        `📅 User ${userOrder._id} - Last Order: ${lastOrderDate.toDateString()}, DiffDays: ${diffDays}`
      );

      let shouldSend = false;

      if (diffDays === 1) {
        console.log("✅ Daily condition matched");
        shouldSend = true;
      } else if (diffDays >= 7 && today.getDay() === lastOrderDate.getDay()) {
        console.log("✅ Weekly condition matched");
        shouldSend = true;
      } else {
        console.log("⏩ No real reminder condition met for this user");
      }

      if (shouldSend) {
        // ✅ Prevent duplicate notifications for same user+day
        const alreadySent = await Notification.findOne({
          user: userOrder._id,
          order: userOrder.lastOrderId,
          type: "order_reminder",
        });

        if (!alreadySent) {
          await Notification.create({
            user: userOrder._id,
            order: userOrder.lastOrderId,
            type: "order_reminder",
            message: "🚰 Do you need water today? Order quickly, stock is low!",
          });
          console.log(`📩 Reminder created for user: ${userOrder._id}`);
        } else {
          console.log(`⚠️ Reminder already exists for user: ${userOrder._id}`);
        }
      }
    }

    console.log("✅ Reminder job finished.\n");
  } catch (error) {
    console.error("❌ Error in reminder job:", error.message);
  }
});
