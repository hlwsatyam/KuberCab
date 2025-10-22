const express = require("express");
const { getManagerApplications, getApplicationDetails, updateManagerReview } = require("../controllers/applicationReview");
const router = express.Router();
 

 

 
router.get("/manager",getManagerApplications);
 
router.get("/:id/details",  getApplicationDetails);
 
router.patch("/:id/review", updateManagerReview);

module.exports = router;
