const mongoose = require("mongoose");

const createDynamicModel = (collectionName, sampleDoc) => {
  const schemaDefinition = {

    clustermanager: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    regionalmanager: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
 longitude:{type:String, defalt:""},
 latitude:{type:String, defalt:""},


 clusterManagerHistory: [
      {
        manager: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        startDate: { type: Date, required: true },
        endDate: { type: Date }, // null/undefined = still working
      },
    ],
 clusterManagerHistory: [
      {
        manager: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        startDate: { type: Date, required: true },
        endDate: { type: Date }, // null/undefined = still working
      },
    ],
 regionalManagerHistory: [
      {
        manager: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        startDate: { type: Date, required: true },
        endDate: { type: Date }, // null/undefined = still working
      },
    ],

  };
  Object.keys(sampleDoc).forEach((key) => {
    schemaDefinition[key] = mongoose.Schema.Types.Mixed;
  });
  

  const schema = new mongoose.Schema(schemaDefinition, { strict: false });
  return mongoose.models[collectionName] || mongoose.model(collectionName, schema, collectionName);
};

module.exports = createDynamicModel;
