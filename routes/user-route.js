const express = require("express");
const {
  createStaff,
  fetchStaffByRole,
  getStaff,
  deleteStaff,
  getStaffByEmpId,
  editStaffByEmpId,
  editStaffByStaff,
  fetchStaffsByRoles,
  getStaffOnlyWithEmpById,
  getStaffOnlyWithImage,

} = require("../controllers/userController.js");
const User = require("../models/User.js");
const Application = require("../models/jobs/applicationSchema.js");

const router = express.Router();

router.post(
  "/create-staff",

  createStaff
);
router.get("/staff", getStaff);

router.get("/roles/:roleID", fetchStaffByRole);
router.post("/multiple/array/roles", fetchStaffsByRoles);
router.get("/staff/:empId", getStaffByEmpId);
router.get("/staffonlywithemp/:empId", getStaffOnlyWithEmpById);
router.get("/staffonlywithEmage/:empId", getStaffOnlyWithImage);
router.put("/staff/:empId", editStaffByEmpId);
router.put("/staff/fromstaff/:empId", editStaffByStaff);
router.delete("/staff/:id", deleteStaff);
 


router.get('/check-existence', async (req, res) => {
  try {
    const { type, value } = req.query;

    if (!type || !value) {
      return res.status(400).json({ error: 'Type and value are required' });
    }

    let query = {};
    if (type === 'email') {
      query.email = value.toLowerCase().trim();
    } else if (type === 'phone') {
      query.contactNumber = value.trim();
    } else {
      return res.status(400).json({ error: 'Invalid type. Use "email" or "phone"' });
    }

    // Check in User collection
    const user = await User.findOne(query).select('firstName lastName contactNumber email');

    if (user) {
      return res.json({ 
        exists: true, 
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          contactNumber: user.contactNumber,
          email: user.email
        }
      });
    } else {
      // Check in Application collection
      let appQuery = {};
      if (type === 'email') {
        appQuery.email = value.toLowerCase().trim();
      } else {
        appQuery.phone = value.trim();
      }

      const application = await Application.findOne(appQuery).select('name phone email').populate('createdBy')

      if (application) {
        return res.json({
          exists: true,
          application: {
            name: application.name,
            phone: application.phone,
            email: application.email,
...application.toObject()
          }
        });
      } else {
        return res.json({ exists: false });
      }
    }
  } catch (error) {
    console.error('Error checking existence:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
router.get("/by-store/:storeId", async (req, res) => {
  try {
    const { storeId } = req.params;

    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    const users = await User.find({ Store: storeId })
      .select("firstName lastName email contactNumber Store isActive");

    res.json({ success: true, users });
  } catch (error) {
    console.error("Error fetching users by store:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});


 
module.exports = router;