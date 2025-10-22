// fetchAndSave.js
const axios = require("axios");
const createDynamicModel = require("../models/dynamicModel");
const { ExternalConfig } = require("../helper/externalVariableConfig");

 

 

 



const fetchAndSaveStoreData = async () => {
  try {
    if (!ExternalConfig.storeFetchAPI) return;

    const response = await axios.get(`${ExternalConfig.storeFetchAPI}/localapi/api/masters/stores`);
    const data = response.data;

    if (!Array.isArray(data)) {
      console.error("API response is not an array");
      return;
    }

    const collectionName = "storelist";
    const Model = createDynamicModel(collectionName, data[0] || {});

    // Bulk replace using StoreId
 const bulkOps = data.map((item) => ({
  updateOne: {
    filter: { StoreId: item.StoreId },
    update: {
      $set: item,             
      $setOnInsert: {          
        createdAt: new Date()
      }
    },
    upsert: true,
  },
}));    

    if (bulkOps.length > 0) {
      await Model.bulkWrite(bulkOps, { ordered: false });
    }

    console.log(`Data upserted into collection: ${collectionName}`);
  } catch (err) {
    console.error("Error fetching or saving data:", err.message);
  }
};
  







module.exports = fetchAndSaveStoreData;
