const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const router = express.Router();

  



function getIndianDate() {
  const nowIST = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );


  const year = nowIST.getFullYear().toString();
  const month = String(nowIST.getMonth() + 1).padStart(2, "0");
  const day = String(nowIST.getDate()).padStart(2, "0");
  return { year, month, day };
}

function getYMDPath() {
  const { year, month, day } = getIndianDate();
  const uploadPath = path.join(__dirname, "../uploads", year, month, day);
  fs.mkdirSync(uploadPath, { recursive: true });
  return uploadPath;
}






const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, getYMDPath());
  },
  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 } // 100 MB limit
});

 

router.post("/", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const relativePath = path.relative(
      path.join(__dirname, "../uploads"),
      req.file.path
    );

    console.log("Uploaded File Path:", relativePath);

    return res.json({
      message: "File uploaded successfully",
      filePath: relativePath
    });
  } catch (error) {
    console.error("File upload error:", error);
    return res.status(500).json({
      error: "Internal Server Error",
      details: error.message
    });
  }
});













module.exports = router;
