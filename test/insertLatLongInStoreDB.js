// first list update
// const fs = require("fs");
// const createDynamicModel = require("../models/dynamicModel");


// const updateLatLongFromJson = async () => {
//   try {
//     // MongoDB connect
    

//     // Dynamic model banao 
//     const Store = createDynamicModel("storelist", {});

//     // JSON import
//     const data = JSON.parse(fs.readFileSync("../server/test/store_location.json", "utf-8"));

//     // map ke through loop
//     await Promise.all(
//       data.map(async (item, index) => {
//         const { "store code": storeCode, latitude, Longitude } = item;
 
//         if (!storeCode) {
//           console.log(`⚠️ Row ${index + 1}: Store code missing, skipped.`);
//           return;
//         } 

//          const store = await Store.findOne({ "StoreId": storeCode });
 
//         if (!store) {
//           console.log(`❌ Not found in DB: ${storeCode}`);
//           return;
//         }

//         if (store.latitude && store.longitude) {
//           console.log(`⏩ Skipped: ${storeCode} already has lat/long`);
//           return;
//         }

//         store.latitude = String(latitude || "");
//         store.longitude = String(Longitude || "");
//         await store.save();

//         console.log(`✅ Updated: ${storeCode} → Lat: ${store.latitude}, Long: ${store.longitude}`);
//       })
//     );

//     console.log("🎉 All updates done!");
    
//   } catch (err) {
//     console.error("❌ Error in updateLatLongFromJson:", err);
//   }
// };

// module.exports = updateLatLongFromJson;


// second list store updte
const fs = require("fs");
const createDynamicModel = require("../models/dynamicModel");

const updateLatLongFromJson = async () => {
  try {
    // Dynamic model banao 
    const Store = createDynamicModel("storelist", {});



  const storesWithoutLatLong = await Store.find({
      $or: [{ latitude: { $in: [null, ""] } }, { longitude: { $in: [null, ""] } }],
    });

    console.log(`📌 Total stores without Lat/Long: ${storesWithoutLatLong.length}`);
    if (storesWithoutLatLong.length > 0) {
      console.log("➡️ Store Codes without Lat/Long:");
      storesWithoutLatLong.forEach((s) => {
        console.log(` - ${s.StoreId} | ${s.DisplayName || ""}`);
      });
    }


return

    // JSON import
    const data = JSON.parse(fs.readFileSync("../server/test/store_location2.json", "utf-8"));

    await Promise.all(
      data.map(async (item, index) => { 
        const { "store code": storeCode, "Latitude-Longitude": latLongStr } = item;

        if (!storeCode) {
          console.log(`⚠️ Row ${index + 1}: Store code missing, skipped.`);
          return;
        }

        // // DB me store find karo
         const store = await Store.findOne({ StoreId: storeCode });

        if (!store) {
          console.log(`❌ Not found in DB: ${storeCode}`);
          return;
        }

        // // Agar pehle se lat/long hain to skip karo
        if (store.latitude && store.longitude) {
          console.log(`⏩ Skipped: ${storeCode} already has lat/long`);
          return;
        }

        let latitude = "";
        let longitude = "";

        // Agar lat-long string available hai to split karo
        if (latLongStr && typeof latLongStr === "string") {
          const parts = latLongStr.split(",");
          if (parts.length === 2) {
            latitude = parts[0].trim();
            longitude = parts[1].trim();
          } else {
            console.log(`⚠️ Invalid LatLong format at row ${index + 1}: ${latLongStr}`);
             return;
          }
        }
console.log(latitude,longitude) 
        // // DB update
        store.latitude = latitude;
        store.longitude = longitude;
        await store.save();

        console.log(`✅ Updated: ${storeCode} → Lat: ${store.latitude}, Long: ${store.longitude}`);
      })
    );

    console.log("🎉 All updates done!");
  } catch (err) {
    console.error("❌ Error in updateLatLongFromJson:", err);
  }
};

module.exports = updateLatLongFromJson;
