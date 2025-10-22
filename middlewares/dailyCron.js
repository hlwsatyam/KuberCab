const DailyStoreConnection = require("../models/StoreEmployeeDailyConnection");

const createDynamicModel = require("../models/dynamicModel");


const Store = createDynamicModel("storelist", {});
async function createDailyStoreConnections() {
  try {
    const stores = await Store.find({});
   
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const store of stores) {
      if(store.StoreStatus !==1) continue
      
          let yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);

      const existingToday = await DailyStoreConnection.findOne({ store: store._id, date: today });
      
     
      if (existingToday    ) continue;  
 
     
     

      const yesterdayRecord = await DailyStoreConnection.findOne({
        store: store._id,
        date: yesterday  
      });
     

      
      const todayRecord = new DailyStoreConnection({
        store: store._id,
        pharmacist1: yesterdayRecord?.pharmacist1 || null,
        pharmacist2: yesterdayRecord?.pharmacist2 || null,
        storeInCharge: yesterdayRecord?.storeInCharge || null,
        date: today
      });

    const trec=  await todayRecord.save();
 

    }

    console.log("✅ Daily store connections created successfully!");
  } catch (error) {
    console.error("❌ Error creating daily store connections:", error);
  }
}

module.exports = createDailyStoreConnections;
