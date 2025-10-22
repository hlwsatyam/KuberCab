const express = require("express");
const router = express.Router();
const User = require("../models/User");
const createDynamicModel=require('../models/dynamicModel')
     const Store = createDynamicModel("storelist", {});


const Department = require("../models/Department");
const Organization = require("../models/Organization");

















router.get("/stats/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;

    let teamUserIds = [];

    // // 1. Check if Department Head
    // const managedDepartments = await Department.find({ head: userId }).select("_id");
    // if (managedDepartments.length > 0) {
    //   const departmentIds = managedDepartments.map(dept => dept._id);

    //   const organizations = await Organization.find({
    //     department: { $in: departmentIds },
    //   }).select("user");

    //   teamUserIds = organizations.map(org => org.user);
    // } else {
    //   // 2. If not Department Head, check Cluster Manager
    //   const allStore = await Store.find({ clustermanager: userId }) 
    //   const storeIds = allStore.map(store => store.StoreId);
 
    //   if (storeIds.length > 0) {
    //     const clusterUsers = await User.find({ Store: { $in: storeIds } }).select("_id");
    //     teamUserIds = clusterUsers.map(u => u._id);
        
    //   } else {
    //     // 3. If not cluster manager → check if normal store user
    //     const currentUser = await User.findById(userId).select("Store");
    //     if (currentUser?.Store) {
    //       const storeUsers = await User.find({ Store: currentUser.Store }).select("_id");
    //       teamUserIds = storeUsers.map(u => u._id);
    //     } else {
    //       teamUserIds = [];
    //     }
    //   }
    // }














 // ✅ check user
    const userInfo = await User.findById(userId);
    if (!userInfo) {
      return res.status(400).json({ message: "User not found!" });
    }

    // ✅ find store with either regionalmanager or clustermanager
    const storeDetails = await Store.findOne({
      $or: [{ regionalmanager: userId }, { clustermanager: userId }]
    }).populate([
      {
        path: "regionalmanager",
        populate: {
          path: "Organization",
          populate: {
            path: "department",
            populate: { path: "head" }
          }
        }
      },
      {
        path: "clustermanager",
        populate: {
          path: "Organization",
          populate: {
            path: "department",
            populate: { path: "head" }
          }
        }
      }
    ]);

 


   // 1. Check if user is Department Head
    const managedDepartments = await Department.find({ head: userId }).select("_id");

    if (managedDepartments.length > 0) {
      const departmentIds = managedDepartments.map(dept => dept._id);

      // Get organizations under those departments
      const organizations = await Organization.find({
        department: { $in: departmentIds },
      }).select("user");

      teamUserIds = organizations.map(org => org.user);
  
    }




// if regional manager
    else if (storeDetails?.regionalmanager  ?._id?.toString()===userId) {
 






const clusterManagers = await Store.distinct("clustermanager", {
  regionalmanager: userId,
});


// ✅ Step 2: find stores without any cluster manager
const storesWithoutCM = await Store.find(
  { regionalmanager: userId, clustermanager: { $exists: false } },
 
);

const storeIdsWithoutCM = storesWithoutCM.map(s => s.StoreId);

// ✅ Step 3: find all users from those stores
const attendanceUsers = await User.distinct("_id", {
  Store: { $in: storeIdsWithoutCM }
});
 
// ✅ Step 4: combine both
  teamUserIds = [...clusterManagers, ...attendanceUsers];
 


 














    } else if (storeDetails?.clustermanager  ?._id?.toString()===userId) {
     






// ✅ Step 2: find stores without any cluster manager
const storesWithtCM = await Store.find(
  { clustermanager: userId },
 
);

const storeIdsWithCM = storesWithtCM.map(s => s.StoreId);

// ✅ Step 3: find all users from those stores
const attendanceUsers = await User.distinct("_id", {
  Store: { $in: storeIdsWithCM }
});
 
// ✅ Step 4: combine both
  teamUserIds = [...attendanceUsers];
 









     
    } else if (userInfo?.Store) {
    

const attendanceUsers = await User.distinct("_id", {
  Store: userInfo?.Store
});

// ✅ Step 4: combine both
  teamUserIds = [...attendanceUsers];
 




    }else{
      
    }
 













    // Stats calculation
    const totalCount = await User.countDocuments({ _id: { $in: teamUserIds } });
    const activeCount = await User.countDocuments({
      _id: { $in: teamUserIds },
      isActive: true,
    });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentJoinCount = await User.countDocuments({
      _id: { $in: teamUserIds },
      dateOfJoining: { $gte: thirtyDaysAgo },
    });
 
    res.json({
      totalCount,
      activeCount,
      recentJoinCount,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});













 




router.get("/users/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const search = req.query.search;

    const skip = (page - 1) * limit;

    let query = {};
    let teamUserIds = [];



 










 // ✅ check user
    const userInfo = await User.findById(userId);
    if (!userInfo) {
      return res.status(400).json({ message: "User not found!" });
    }

    // ✅ find store with either regionalmanager or clustermanager
    const storeDetails = await Store.findOne({
      $or: [{ regionalmanager: userId }, { clustermanager: userId }]
    }).populate([
      {
        path: "regionalmanager",
        populate: {
          path: "Organization",
          populate: {
            path: "department",
            populate: { path: "head" }
          }
        }
      },
      {
        path: "clustermanager",
        populate: {
          path: "Organization",
          populate: {
            path: "department",
            populate: { path: "head" }
          }
        }
      }
    ]);

    


   // 1. Check if user is Department Head
    const managedDepartments = await Department.find({ head: userId }).select("_id");

    if (managedDepartments.length > 0) {
      const departmentIds = managedDepartments.map(dept => dept._id);

      // Get organizations under those departments
      const organizations = await Organization.find({
        department: { $in: departmentIds },
      }).select("user");

      teamUserIds = organizations.map(org => org.user);
   query._id = { $in: teamUserIds };
    }




// if regional manager
    else if (storeDetails?.regionalmanager?._id?.toString()===userId) {
 
console.log(storeDetails)





const clusterManagers = await Store.distinct("clustermanager", {
  regionalmanager: userId,
});


// ✅ Step 2: find stores without any cluster manager
const storesWithoutCM = await Store.find(
  { regionalmanager: userId, clustermanager: { $exists: false } },
 
);

const storeIdsWithoutCM = storesWithoutCM.map(s => s.StoreId);

// ✅ Step 3: find all users from those stores
const attendanceUsers = await User.distinct("_id", {
  Store: { $in: storeIdsWithoutCM }
});

// ✅ Step 4: combine both
  teamUserIds = [...clusterManagers, ...attendanceUsers];
 


query._id = { $in: teamUserIds };














    } else if (storeDetails?.clustermanager?._id?.toString()===userId) {
     






// ✅ Step 2: find stores without any cluster manager
const storesWithtCM = await Store.find(
  { clustermanager: userId },
 
);

const storeIdsWithCM = storesWithtCM.map(s => s.StoreId);

// ✅ Step 3: find all users from those stores
const attendanceUsers = await User.distinct("_id", {
  Store: { $in: storeIdsWithCM }
});

// ✅ Step 4: combine both
  teamUserIds = [...attendanceUsers];
query._id = { $in: teamUserIds };









     
    } else if (userInfo?.Store) {
    

const attendanceUsers = await User.distinct("_id", {
  Store: userInfo?.Store
});

// ✅ Step 4: combine both
  teamUserIds = [...attendanceUsers];
query._id = { $in: teamUserIds };




    }else{

    }
 























    // // 1. Check if user is Department Head
    // const managedDepartments = await Department.find({ head: userId }).select("_id");

    // if (managedDepartments.length > 0) {
    //   const departmentIds = managedDepartments.map(dept => dept._id);

    //   // Get organizations under those departments
    //   const organizations = await Organization.find({
    //     department: { $in: departmentIds },
    //   }).select("user");

    //   teamUserIds = organizations.map(org => org.user);
    //   query._id = { $in: teamUserIds };
    // } else {
    //   // 2. If not department head, check if Cluster Manager
    //   const allStore = await Store.find({ clustermanager: userId }).select("StoreId");
    //   const storeIds = allStore.map(store => store.StoreId);

    //   if (storeIds.length > 0) {
    //     // Cluster manager case
    //     const clusterUsers = await User.find({ Store: { $in: storeIds } }).select("_id");
    //     teamUserIds = clusterUsers.map(u => u._id);
    //     query._id = { $in: teamUserIds };
    //   } else {
    //     // 3. If not dept head or cluster manager → check if normal store user
    //     const currentUser = await User.findById(userId).select("Store");
    //     if (currentUser?.Store) {
    //       const storeUsers = await User.find({ Store: currentUser.Store }).select("_id");
    //       teamUserIds = storeUsers.map(u => u._id);
    //       query._id = { $in: teamUserIds };
    //     } else {
    //       // No role, no store → no users
    //       query._id = { $in: [] };
    //     }
    //   }
    // }




















    // Status filter
    if (status !== undefined && status !== "undefined" && status !== null && status !== "") {
      query.isActive = status === "true";
    }

    // Search filter
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { "EmployeeId.employeeId": { $regex: search, $options: "i" } },
      ];
    }

    // Get users with pagination
    const users = await User.find(query)
      .populate("EmployeeId", "employeeId")
      .populate("Profile")
      .populate("Store", "storeName")
      .select("-password")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // Format users for response
    const formattedUsers = users.map(user => ({
      ...user.toObject(),
      employeeId: user.EmployeeId?.employeeId,
      storeName: user.Store?.storeName,
    }));

    // Get total count for pagination
    const totalCount = await User.countDocuments(query);

    res.json({
      users: formattedUsers,
      totalCount,
      page,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});







router.get("/myteam/analytics/:id", async (req, res) => {
  try {
    const headId = req.params.id;

    // Step 1: Find all departments where this user is the head
    const departments = await Department.find({ head: headId }).select('_id');
    const departmentIds = departments.map(dept => dept._id);

    if (departmentIds.length === 0) {
      return res.status(200).json({ 
        totalMembers: 0,
        activeMembers: 0,
        inactiveMembers: 0 
      });
    }

    // Step 2: Aggregate to count total, active, and inactive members
    const result = await User.aggregate([
      // Lookup organization data
      {
        $lookup: {
          from: "organizations",
          localField: "Organization",
          foreignField: "_id",
          as: "orgData",
        },
      },
      { $unwind: "$orgData" },

      // Match users in the departments where head is the given ID
      {
        $match: {
          "orgData.department": { $in: departmentIds }
        }
      },

      // Group to count active and inactive members
      {
        $group: {
          _id: null,
          totalMembers: { $sum: 1 },
          activeMembers: {
            $sum: { $cond: [{ $eq: ["$isActive", true] }, 1, 0] }
          },
          inactiveMembers: {
            $sum: { $cond: [{ $eq: ["$isActive", false] }, 1, 0] }
          }
        }
      }
    ]);

    // Default response if no members found
    const response = result[0] || {
      totalMembers: 0,
      activeMembers: 0,
      inactiveMembers: 0
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error" });
  }
});
































// router.get("/allusers/:userId", async (req, res) => {
//   try {
//     // Step 1: Find all departments where this user is the head
//     const departments = await Department.find({ head: req.params.userId });

//     if (!departments || departments.length === 0) {
//       return res.status(404).json({ message: "No departments found where user is head" });
//     }

//     // Get department IDs
//     const departmentIds = departments.map(dept => dept._id);

//     // Step 2: Find all organizations that belong to these departments
//     const organizations = await Organization.find({
//       department: { $in: departmentIds }
//     });

//     // Get user IDs from these organizations
//     const userIds = organizations.map(org => org.user);

//     // Step 3: Find all users from these organizations
//     const users = await User.find({
//       _id: { $in: userIds }
//     }).populate([
//       {
//         path: "EmployeeId",
//         strictPopulate: false,
//       },
//       {
//         path: "Store",
//         strictPopulate: false,
//       },
//       {
//         path: "Organization",
//         populate: {
//           path: "department",
//           model: "Department"
//         }
//       }
//     ]);

//     res.json(users);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// ✅ Get Single User by ID
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Update User
router.put("/:id", async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } // return updated document
    );
    if (!updatedUser)
      return res.status(404).json({ message: "User not found" });
    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// ✅ Delete User
router.delete("/:id", async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser)
      return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
