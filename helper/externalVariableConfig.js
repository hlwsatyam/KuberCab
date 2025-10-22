const ExternalVariables = require("../models/setting/externalvariable");

// Default values (in case DB is empty)
let configData = {
  storeFetchAPI: "",

  // add more keys as per your schema
};

const loadExternalConfig = async () => {
  try {
    const config = await ExternalVariables.findOne();
    if (config) {
      // Update configData dynamically based on DB fields
      Object.entries(config._doc).forEach(([key, value]) => {
        if (key in configData) { 
          configData[key] = value || configData[key];
        }
      });
    }
    console.log("updated config data")
  } catch (error) {
    console.error("Failed to load external config:", error.message);
  }
};



module.exports = {
  ExternalConfig: configData,
  refreshExternalConfig: loadExternalConfig,
};
