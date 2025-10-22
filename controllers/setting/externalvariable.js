
const { refreshExternalConfig } = require("../../helper/externalVariableConfig");
const Settings = require("../../models/setting/externalvariable");

// Get current settings
exports.getSettings = async (req, res) => {
  try {
    const settings = await Settings.findOne();
    if (!settings) {
      return res.status(404).json({ message: "Settings not found" });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update settings
exports.updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    console.log(req.body);

    // Corrected loop
    Object.entries(req.body).forEach(([key, value]) => {
      if (value !== undefined) {
        settings[key] = value;
      }
    });

    await settings.save();
    refreshExternalConfig()
    res.json(settings);
  } catch (error) {
    console.error("Error updating settings:", error);
    res.status(400).json({ message: error.message });
  }
};
