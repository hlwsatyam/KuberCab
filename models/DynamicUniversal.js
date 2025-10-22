// models/dynamicModel.js
const mongoose = require("mongoose");

/**
 * Creates a dynamic mongoose model for any collection
 * @param {string} collectionName - MongoDB collection name
 * @param {Object} sampleData - Sample object to create schema dynamically
 */
function createDynamicModel(collectionName, sampleData) {
  if (!sampleData || typeof sampleData !== "object") {
    throw new Error("Sample data is required to create dynamic schema");
  }

  const schemaDefinition = {};

  // Generate schema fields dynamically
  for (const key in sampleData) {
    const value = sampleData[key];
    if (typeof value === "string") {
      schemaDefinition[key] = { type: String };
    } else if (typeof value === "number") {
      schemaDefinition[key] = { type: Number };
    } else if (typeof value === "boolean") {
      schemaDefinition[key] = { type: Boolean };
    } else if (value instanceof Date) {
      schemaDefinition[key] = { type: Date };
    } else if (Array.isArray(value)) {
      schemaDefinition[key] = { type: [mongoose.Schema.Types.Mixed] };
    } else if (typeof value === "object" && value !== null) {
      schemaDefinition[key] = { type: mongoose.Schema.Types.Mixed };
    } else {
      schemaDefinition[key] = { type: mongoose.Schema.Types.Mixed };
    }
  }

  const schema = new mongoose.Schema(schemaDefinition, { strict: false });

  // Prevent model overwrite error in watch mode
  return mongoose.models[collectionName] || mongoose.model(collectionName, schema);
}

module.exports = { createDynamicModel };
