require('dotenv').config();
const express = require("express");
const dotenv = require('dotenv');
const connectdb = require('./database/db');
const userroutes = require('./routes/User');
const cors = require('cors');
const product = require('./routes/product');
const Cart = require('./routes/cart');
const order = require('./routes/Order');
const feedback = require('./routes/feedbackRoutes');
const notification = require('./routes/notification');
require("./utils/cronJobs");
const mapRoutes = require('./routes/mapRoutes')

const createDefaultAdmin = require("./utils/createAdmin"); // ✅ import

const app = express();
dotenv.config();
app.use(cors());
app.use(express.json());
const port = process.env.PORT;

app.use("/api/", userroutes);
app.use('/api', product);
app.use("/api", Cart);
app.use('/api', order);
app.use('/api/feedback', feedback);
app.use('/api', notification);
app.use('/api/',mapRoutes)

// static files
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.send("server is running");
});

app.listen(port, async () => {
  console.log(`server is running in port ${port}`);
  await connectdb();
  await createDefaultAdmin(); // ✅ Create admin if not exists
});
