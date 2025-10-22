const express = require("express");
const {
  loginUser,
  fetchUser,
  createUser,
  verifyToken,
  createDepartment,
  createRole,
  forgotPassword,
  convertUserFromOnboarding,
  checkEmployeeConversion,
  deleteExp,
  deleteASset,
  deleteDocs,
  getCompanyStats,
  ProfileImageUpdate,
  getRecruiterStats,
  sendOTP,
  verifyOTP,
  checkVerificationStatus,
} = require("../controllers/authController");
const ProfileImageUpload = require("../middlewares/uploadProfile");
const dayjs = require("dayjs");
const utc = require( "dayjs/plugin/utc.js");
const timezone = require("dayjs/plugin/timezone.js") 


const createDynamicModel  = require("../models/dynamicModel");  
 


dayjs.extend(utc);
dayjs.extend(timezone);
const router = express.Router(); 

router.post("/login", loginUser);
router.get("/server-time", (req, res) => {
  try {
    // Always return Indian Time in ISO format
    const indianTime = dayjs().tz("Asia/Kolkata").toISOString();

    res.json({
      success: true,
      serverTime: indianTime,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to get server time" });
  }
});
router.post("/profile/image/upload", ProfileImageUpload.any(),ProfileImageUpdate);
router.delete("/deleteExp/:id", deleteExp);
router.delete("/deleteAsset/:id", deleteASset);
router.delete("/deleteDocs/:id", deleteDocs);
router.post("/forgot-password", forgotPassword);
router.post("/auth/verify", verifyToken);
router.get("/fetchUser", fetchUser);
router.get("/hiring/comp/stats", getCompanyStats);
router.get("/hiring/recruiter/stats", getRecruiterStats);
router.post("/createUser", createUser);
router.post("/employees/convert", convertUserFromOnboarding);
router.get("/employees/check-conversion", checkEmployeeConversion);
router.post("/createRole", createRole);
router.post("/departments", createDepartment);



router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.get('/verification-status/:userId', checkVerificationStatus );
 


module.exports = router;
