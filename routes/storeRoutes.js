const express = require("express");
const createDynamicModel  = require("../models/dynamicModel");  
const { default: mongoose } = require("mongoose");
const router = express.Router();
const Store = createDynamicModel("storelist", {});
 
 
// GET stores with pagination + search
router.get("/", async (req, res) => {
  try {
    let { page = 1, limit = 10, search = "" } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    // const query = {};
    // if (search) {
    //   query.$or = [
    //     { StoreId: { $regex: search, $options: "i" } },
    //     { StoreName: { $regex: search, $options: "i" } },
    //     { StoreAdd: { $regex: search, $options: "i" } },
    //   ];
    // }


    function escapeRegex(text) {
      return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    const query = {};
    if (search) {
      const safeSearch = escapeRegex(search);
      query.$or = [
        { StoreId:   { $regex: safeSearch, $options: "i" } },
        { StoreName: { $regex: safeSearch, $options: "i" } },
        { StoreAdd:  { $regex: safeSearch, $options: "i" } },
      ];
    }



    const total = await Store.countDocuments(query);

 

    const stores = await Store.find(query).populate('clustermanager').populate("regionalmanager")
      .skip((page - 1) * limit)
      .limit(limit)
     

    res.json({ data: stores, total, page, limit });
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message });
  }
});


 
 


const geodesic = require("geographiclib-geodesic");
const geod = geodesic.Geodesic.WGS84;

router.get("/nearest-store", async (req, res) => {
  try {
    const { lat, long } = req.query;

    // Validate input
    const latitude = parseFloat(lat);
    const longitude = parseFloat(long);

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: "Provide valid latitude and longitude" });
    }

    // Fetch all stores
    const stores = await Store.find();
    if (!stores || stores.length === 0) {
      return res.status(404).json({ error: "No stores found" });
    }

    // Calculate distance for each store
    const storesWithDistance = stores
      .map((store) => {
        if (!store.latitude || !store.longitude) return null;

        const storeLat = parseFloat(store.latitude);
        const storeLon = parseFloat(store.longitude);
        if (isNaN(storeLat) || isNaN(storeLon)) return null;

        // Use geographiclib-geodesic
        const result = geod.Inverse(latitude, longitude, storeLat, storeLon);
        const distanceMeters = result.s12; // distance in meters

        return { ...store.toObject(), distanceMeters };
      })
      .filter((s) => s !== null);

    if (storesWithDistance.length === 0) {
      return res.status(404).json({ error: "No valid stores with location" });
    }

    // Find nearest store
    const nearestStore = storesWithDistance.sort(
      (a, b) => a.distanceMeters - b.distanceMeters
    )[0];

    // Threshold = 50m
    const isWithin50m = nearestStore.distanceMeters <= 200;

    res.json({
      nearestStore,
      distance: `${(nearestStore.distanceMeters / 1000).toFixed(2)} km`,
      message: isWithin50m
        ? "you are in store!"
        : "ohh! you are outside the store . Urgent call 9896062723 for help.",
    });
  } catch (error) {
    console.error("Error finding nearest store:", error);
    res.status(500).json({ error: error.message });
  }
});


  

 


 



 



router.get("/my/:user", async (req, res) => {
  try {
    const userId = req.params.user;

    // Today's date range
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    // Find whether user is regional / cluster
    const storeDetails = await Store.findOne({
      $or: [{ regionalmanager: userId }, { clustermanager: userId }]
    });

    // Decide match condition
    let matchCondition = {};
    if (storeDetails?.regionalmanager?.toString() === userId) {
      // ✅ Regional manager
      matchCondition = { regionalmanager: new mongoose.Types.ObjectId(userId) };
    } else if (storeDetails?.clustermanager?.toString() === userId) {
      // ✅ Cluster manager
      matchCondition = { clustermanager: new mongoose.Types.ObjectId(userId) };
    } else {
      // ✅ Neither → show all
      matchCondition = {};
    }

    const stores = await Store.aggregate([
      { $match: matchCondition },

      // populate clustermanager
      {
        $lookup: {
          from: "users",
          localField: "clustermanager",
          foreignField: "_id",
          as: "clustermanager"
        }
      },
      { $unwind: { path: "$clustermanager", preserveNullAndEmptyArrays: true } },

      // populate regionalmanager
      {
        $lookup: {
          from: "users",
          localField: "regionalmanager",
          foreignField: "_id",
          as: "regionalmanager"
        }
      },
      { $unwind: { path: "$regionalmanager", preserveNullAndEmptyArrays: true } },

      // ✅ clusterManagerHistory populate
      {
        $lookup: {
          from: "users",
          localField: "clusterManagerHistory.manager",
          foreignField: "_id",
          as: "clusterManagerHistoryUsers"
        }
      },
      {
        $addFields: {
          clusterManagerHistory: {
            $map: {
              input: "$clusterManagerHistory",
              as: "history",
              in: {
                manager: {
                  $arrayElemAt: [
                    {
                      $filter: {
                        input: "$clusterManagerHistoryUsers",
                        as: "u",
                        cond: { $eq: ["$$u._id", "$$history.manager"] }
                      }
                    },
                    0
                  ]
                },
                startDate: "$$history.startDate",
                endDate: "$$history.endDate"
              }
            }
          }
        }
      },
      { $project: { clusterManagerHistoryUsers: 0 } },

      // ✅ today's assignment
      {
        $lookup: {
          from: "dailystoreempconnections",
          let: { storeId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$store", "$$storeId"] },
                    { $gte: ["$date", todayStart] },
                    { $lt: ["$date", todayEnd] }
                  ]
                }
              }
            },
            {
              $lookup: {
                from: "users",
                localField: "pharmacist1",
                foreignField: "_id",
                as: "pharmacist1"
              }
            },
            { $unwind: { path: "$pharmacist1", preserveNullAndEmptyArrays: true } },
            {
              $lookup: {
                from: "users",
                localField: "pharmacist2",
                foreignField: "_id",
                as: "pharmacist2"
              }
            },
            { $unwind: { path: "$pharmacist2", preserveNullAndEmptyArrays: true } },
            {
              $lookup: {
                from: "users",
                localField: "storeInCharge",
                foreignField: "_id",
                as: "storeInCharge"
              }
            },
            { $unwind: { path: "$storeInCharge", preserveNullAndEmptyArrays: true } }
          ],
          as: "todayAssignment"
        }
      },
      {
        $addFields: {
          todayAssignment: { $arrayElemAt: ["$todayAssignment", 0] }
        }
      }
    ]);

    res.json(stores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});
















router.post("/", async (req, res) => {
  try {
    const store = new Store(req.body);
    await store.save();
    res.json(store);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE store
 
 
 

 
 

router.put("/:id", async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);
    if (!store) return res.status(404).json({ message: "Store not found" });

    const updateData = { ...req.body };

    // Validate and convert StoreStatus
    if (req.body.StoreStatus !== undefined) {
      const status = Number(req.body.StoreStatus);
      if (isNaN(status)) {
        return res.status(400).json({ message: "Invalid StoreStatus value" });
      }
      updateData.StoreStatus = status;
    }

    // Helper function to update manager history
    const updateManagerHistory = (managerType, historyField, newManagerId) => {
      if (!mongoose.isValidObjectId(newManagerId)) {
        return res.status(400).json({ message: `Invalid ${managerType} ID` });
      }
      
      const currentManager = store[managerType] ? store[managerType].toString() : null;
      
      if (!currentManager) {
        // First-time assignment
        updateData[managerType] = newManagerId;
        updateData[historyField] = [
          ...(store[historyField] || []),
          { manager: newManagerId, startDate: new Date() },
        ];
      } else if (currentManager !== newManagerId) {
        // Manager change
        updateData[managerType] = newManagerId;
        
        let updatedHistory = [];
        store[historyField].forEach((h) => {
          updatedHistory.push({
            manager: h.manager,
            startDate: h.startDate,
            endDate: h.endDate ? h.endDate : new Date()
          });
        });

        updatedHistory.push({
          manager: newManagerId,
          startDate: new Date(),
        });

        updateData[historyField] = updatedHistory;
      }
    };

    // Update cluster manager if provided
    if (req.body.clustermanager) {
      updateManagerHistory("clustermanager", "clusterManagerHistory", req.body.clustermanager);
    }

    // Update regional manager if provided
    if (req.body.regionalmanager) {
      updateManagerHistory("regionalmanager", "regionalManagerHistory", req.body.regionalmanager);
    }

    // Perform atomic update
    const updated = await Store.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    res.json(updated);
  } catch (error) {
    console.log(error)
    res.status(400).json({ message: error.message });
  }
});







// DELETE store
router.delete("/:id", async (req, res) => {
  try {
    await Store.findByIdAndDelete(req.params.id);
    res.json({ message: "Store deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}); 


router.get("/single/store/:id", async (req, res) => {
  const storeId = req.params.id;
 
 
if (!storeId || storeId === "undefined") {
  return res.status(400).json({ message: "Valid Store ID is required" });
}

  try {
    const store = await Store.findOne({ StoreId: storeId }).populate('regionalmanager').populate('clustermanager')

    if (!store) {
      return res.status(404).json({ message: "Store not found" });
    }

    res.status(200).json(store);
  } catch (error) {
    console.error("Error fetching store:", error);
    res.status(500).json({ message:error?.message || "Internal server error" });
  }
}); 

module.exports = router;
