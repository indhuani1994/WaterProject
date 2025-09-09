const express = require("express");
const { createMap, getAllMaps, getMapById, updateMap, deleteMap } = require("../controller/mapController");
const {isauth} = require('../middleware/isauth');
const Map = require("../model/Map")


const router = express.Router();

// CRUD Routes
router.post("/map", createMap);        // Add new route
router.get("/maps", getAllMaps);       // Get all routes
router.get('/map/areas',  async (req, res) => {
  try {
    const maps = await Map.find().select('to'); // only fetch 'to'
    const areas = [...new Set(maps.map(m => m.to))]; // remove duplicates
    res.status(200).json({ success: true, areas });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
router.get("/map/:id", getMapById);    // Get one route by id
router.put("/map/:id", updateMap);     // Update route
router.delete("/map/:id", deleteMap);  // Delete route

module.exports = router;
