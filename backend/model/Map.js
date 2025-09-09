const mongoose = require("mongoose");

const mapSchema = new mongoose.Schema({
  route: { 
    type: String, 
    required: true, 
    trim: true 
  },
  from: {
    type: String,
    required: true,
    trim: true
  },
  to: {
    type: String,
    required: true,
    trim: true
  },
  km: {
    type: Number,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model("Map", mapSchema);
