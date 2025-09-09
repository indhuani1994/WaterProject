const Map = require("../model/Map");

// ✅ Create new route
exports.createMap = async (req, res) => {
  try {
    const { route, from, to, km } = req.body;

    const newMap = await Map.create({ route, from, to, km });

    res.status(201).json({
      success: true,
      message: "Route saved successfully",
      map: newMap
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get all routes
exports.getAllMaps = async (req, res) => {
  try {
    const maps = await Map.find();
    res.status(200).json({ success: true, maps });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get route by ID
exports.getMapById = async (req, res) => {
  try {
    const map = await Map.findById(req.params.id);
    if (!map) {
      return res.status(404).json({ success: false, message: "Route not found" });
    }
    res.status(200).json({ success: true, map });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Update route by ID
exports.updateMap = async (req, res) => {
  try {
    const { route, from, to, km } = req.body;

    const updatedMap = await Map.findByIdAndUpdate(
      req.params.id,
      { route, from, to, km },
      { new: true }
    );

    if (!updatedMap) {
      return res.status(404).json({ success: false, message: "Route not found" });
    }

    res.status(200).json({
      success: true,
      message: "Route updated successfully",
      map: updatedMap
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Delete route by ID
exports.deleteMap = async (req, res) => {
  try {
    const deletedMap = await Map.findByIdAndDelete(req.params.id);

    if (!deletedMap) {
      return res.status(404).json({ success: false, message: "Route not found" });
    }

    res.status(200).json({ success: true, message: "Route deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
